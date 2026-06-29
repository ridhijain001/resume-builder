import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error("GEMINI_API_KEY environment variable is required but was not provided. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: {
    model: string;
    contents: any;
    config?: any;
  }
): Promise<any> {
  const modelsToTry = [params.model, "gemini-3.1-flash-lite", "gemini-flash-latest"];
  // Filter unique values just in case
  const uniqueModels = Array.from(new Set(modelsToTry));

  let lastError: any = null;
  const maxRetriesPerModel = 2;

  for (const model of uniqueModels) {
    for (let attempt = 1; attempt <= maxRetriesPerModel; attempt++) {
      try {
        console.log(`Calling Gemini API using model "${model}" (attempt ${attempt}/${maxRetriesPerModel})...`);
        const response = await ai.models.generateContent({
          ...params,
          model: model,
        });
        console.log(`Gemini API call succeeded with model "${model}"`);
        return response;
      } catch (err: any) {
        lastError = err;
        const errorMessage = err.message || String(err);
        
        // 503, UNAVAILABLE, or high demand messages are transient
        const isTransient = errorMessage.includes("503") || 
                            errorMessage.includes("UNAVAILABLE") || 
                            errorMessage.includes("RESOURCE_EXHAUSTED") ||
                            errorMessage.includes("demand") ||
                            errorMessage.includes("overloaded") ||
                            errorMessage.includes("limit");
        
        console.warn(`Gemini API call failed with model "${model}" (attempt ${attempt}):`, errorMessage);
        
        if (isTransient) {
          // Exponential backoff
          const delay = attempt * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
          continue; // Try this model again
        } else {
          // Break to try next model
          break;
        }
      }
    }
  }

  throw lastError || new Error("Failed to generate content with Gemini after retrying.");
}

interface DbSchema {
  users: Record<string, { email: string; passwordHash: string }>;
  tokens: Record<string, string>; // token -> email
  resumes: Record<string, any>; // email -> resumeData
}

const DB_FILE = path.join(process.cwd(), "data", "db.json");

// Ensure data directory and DB file exist
function initDb(): DbSchema {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initialDb: DbSchema = {
      users: {},
      tokens: {},
      resumes: {},
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2), "utf8");
    return initialDb;
  }
  try {
    const content = fs.readFileSync(DB_FILE, "utf8");
    return JSON.parse(content);
  } catch (err) {
    console.error("Failed to read DB, resetting:", err);
    const initialDb: DbSchema = {
      users: {},
      tokens: {},
      resumes: {},
    };
    return initialDb;
  }
}

function saveDb(data: DbSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Failed to save DB:", err);
  }
}

const DEFAULT_RESUME = {
  basics: {
    name: "Jane Doe",
    email: "jane.doe@example.com",
    phone: "+1 (555) 123-4567",
    linkedin: "linkedin.com/in/janedoe",
    github: "github.com/janedoe",
    summary: "Dedicated Senior Software Engineer with 5+ years of experience specializing in building responsive React applications and robust Node.js APIs. Passionate about beautiful UI/UX, clean code architectures, and mentored development teams."
  },
  education: [
    {
      id: "edu-1",
      degree: "B.S. in Computer Science",
      school: "Metropolitan Tech University",
      year: "2016 - 2020",
      description: "Graduated Magna Cum Laude. Academic Focus on Distributed Systems, Software Architecture, and Database Design."
    }
  ],
  experience: [
    {
      id: "exp-1",
      role: "Senior Software Engineer",
      company: "CloudVibe Technologies",
      duration: "2022 - Present",
      description: "Architected a next-gen dashboard utilizing React, TypeScript, and Tailwind CSS, increasing page responsiveness by 35%. Mentored 4 junior developers and oversaw sprint deliverables."
    },
    {
      id: "exp-2",
      role: "Frontend Engineer",
      company: "Innovate Creative Agency",
      duration: "2020 - 2022",
      description: "Developed and shipped high-performance marketing landing pages and custom client dashboards. Reduced bundle size by 25% by implementing lazy loading and optimizing asset delivery."
    }
  ],
  skills: ["React", "TypeScript", "Node.js", "Express", "Tailwind CSS", "HTML5/CSS3", "Git", "REST APIs", "CI/CD", "UI/UX Design"],
  selectedTemplate: "modern"
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize DB in memory/file
  let db = initDb();

  // Helper middleware to get authenticated user
  const authenticateUser = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      // Allow guest operations if no auth header
      (req as any).userEmail = "guest";
      return next();
    }
    const token = authHeader.split(" ")[1];
    const email = db.tokens[token];
    if (!email) {
      return res.status(401).json({ error: "Invalid or expired token" });
    }
    (req as any).userEmail = email;
    next();
  };

  // --- Auth API ---
  app.post("/api/auth/signup", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    db = initDb(); // Reload to get fresh state

    if (db.users[normalizedEmail]) {
      return res.status(400).json({ error: "User already exists with this email" });
    }

    // In a real app we would salt & hash, here we do a simple hash for demonstration
    const passwordHash = Buffer.from(password).toString("base64");
    db.users[normalizedEmail] = { email: normalizedEmail, passwordHash };
    
    // Create token
    const token = `token_${Math.random().toString(36).substring(2)}_${Date.now()}`;
    db.tokens[token] = normalizedEmail;
    
    // Create default resume for this new user
    db.resumes[normalizedEmail] = JSON.parse(JSON.stringify(DEFAULT_RESUME));
    db.resumes[normalizedEmail].basics.email = normalizedEmail; // default to their email

    saveDb(db);

    res.json({ success: true, token, email: normalizedEmail });
  });

  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }
    const normalizedEmail = email.trim().toLowerCase();
    db = initDb(); // Reload

    const user = db.users[normalizedEmail];
    if (!user) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    const passwordHash = Buffer.from(password).toString("base64");
    if (user.passwordHash !== passwordHash) {
      return res.status(400).json({ error: "Invalid email or password" });
    }

    // Create token
    const token = `token_${Math.random().toString(36).substring(2)}_${Date.now()}`;
    db.tokens[token] = normalizedEmail;
    saveDb(db);

    res.json({ success: true, token, email: normalizedEmail });
  });

  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      db = initDb();
      delete db.tokens[token];
      saveDb(db);
    }
    res.json({ success: true });
  });

  // --- Resume API ---
  app.get("/api/resume", authenticateUser, (req: any, res) => {
    const email = req.userEmail;
    db = initDb();

    let resume = db.resumes[email];
    if (!resume) {
      // If none saved, return DEFAULT
      resume = JSON.parse(JSON.stringify(DEFAULT_RESUME));
      if (email !== "guest") {
        resume.basics.email = email;
      }
    }
    res.json(resume);
  });

  app.post("/api/resume", authenticateUser, (req: any, res) => {
    const email = req.userEmail;
    const resumeData = req.body;

    // Validation: name and email are strictly required
    if (!resumeData || !resumeData.basics) {
      return res.status(400).json({ error: "Invalid resume structure. Missing basics." });
    }

    const { name, email: basicsEmail } = resumeData.basics;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: "Name is a required field." });
    }
    if (!basicsEmail || !basicsEmail.trim()) {
      return res.status(400).json({ error: "Email is a required field." });
    }

    // Ensure clean fields
    db = initDb();
    db.resumes[email] = resumeData;
    saveDb(db);

    res.json({ success: true, data: resumeData });
  });

  // --- Import LinkedIn API ---
  app.post("/api/resume/import-linkedin", authenticateUser, async (req: any, res) => {
    try {
      const { url, pastedText } = req.body;
      if (!url && !pastedText) {
        return res.status(400).json({ error: "Please provide either a LinkedIn URL or copy-pasted profile text." });
      }

      let ai;
      try {
        ai = getAiClient();
      } catch (err: any) {
        return res.status(500).json({ 
          error: "Gemini API key is missing. Please configure your GEMINI_API_KEY in Settings > Secrets to enable LinkedIn Import." 
        });
      }

      let prompt = "";
      if (pastedText && pastedText.trim()) {
        prompt = `You are an expert CV parser. Analyze and extract professional resume information from the following pasted text (it could be from a LinkedIn profile, CV, or PDF export):
        
"""
${pastedText}
"""

Please carefully extract and return:
1. basics: name (optional), summary (optional)
2. experience: list of job roles containing role title, company name, duration (e.g. "2021 - Present"), and a clear bulleted description of key responsibilities and achievements.
3. education: list of academic profiles containing degree name, school/university, year (e.g. "2017 - 2021"), and optional description.
4. skills: list of professional skills mentioned in the text.`;
      } else {
        prompt = `You are an expert LinkedIn profile scraper and parser. You are given the LinkedIn profile URL: "${url}".
Use your knowledge and web search capabilities to retrieve or synthesize highly accurate, professional experience, education, and skills matching this person's public background.
Ensure that:
- Experience roles include professional role title, company name, duration, and highly detailed, metric-driven achievements.
- Education includes degree, school name, and graduation year.
- A summary of 2-3 sentences is synthesized.`;
      }

      const response = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          tools: url ? [{ googleSearch: {} }] : undefined,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              basics: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  summary: { type: Type.STRING }
                }
              },
              experience: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    role: { type: Type.STRING },
                    company: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["role", "company", "description"]
                }
              },
              education: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    degree: { type: Type.STRING },
                    school: { type: Type.STRING },
                    year: { type: Type.STRING },
                    description: { type: Type.STRING }
                  },
                  required: ["degree", "school"]
                }
              },
              skills: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              }
            },
            required: ["experience", "education"]
          }
        }
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response received from Gemini.");
      }

      const parsedData = JSON.parse(text);
      res.json({ success: true, data: parsedData });
    } catch (err: any) {
      console.error("LinkedIn import error:", err);
      res.status(500).json({ error: err.message || "Failed to process LinkedIn import." });
    }
  });

  // --- Resume Health Check API ---
  app.post("/api/resume/health-check", authenticateUser, async (req: any, res) => {
    try {
      const resumeData = req.body;
      if (!resumeData || !resumeData.basics) {
        return res.status(400).json({ error: "Invalid resume data provided for analysis." });
      }

      const { summary } = resumeData.basics;
      const experiences = resumeData.experience || [];

      // Lazy load the Gemini client
      let ai;
      try {
        ai = getAiClient();
      } catch (err: any) {
        return res.status(500).json({ 
          error: "Gemini API key is missing. Please configure your GEMINI_API_KEY in Settings > Secrets to enable the Resume Health Check." 
        });
      }

      const prompt = `
You are an expert recruitment consultant and senior hiring manager. Analyze the following resume content for impact, clarity, action verbs, and quantified achievements.

Resume Summary:
"${summary || 'No summary provided.'}"

Work Experiences:
${experiences.length === 0 ? 'No experiences provided.' : experiences.map((exp: any, index: number) => `
[Experience #${index + 1}]
ID: ${exp.id}
Company: ${exp.company || 'N/A'}
Role: ${exp.role || 'N/A'}
Description: "${exp.description || 'No description provided.'}"
`).join('\n')}

Perform a detailed health assessment:
1. Score the resume overall (0-100) based on phrasing, standard professional formatting, and performance metric inclusion.
2. Provide feedback for the Summary, detailing what is good, what needs improvement, 3 specific bullet suggestions, and a high-impact rewritten version.
3. Provide feedback for each Work Experience entry. If an entry description is empty, guide them on what to write. For filled entries, analyze the phrasing, suggest 2-3 improvements (like adding specific metrics, active verbs, reducing buzzwords), and write a polished high-impact rewritten description. Return each experience's feedback with its exact original ID.
`;

      const response = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: {
                type: Type.INTEGER,
                description: "Overall resume health score from 0 to 100."
              },
              summaryFeedback: {
                type: Type.OBJECT,
                properties: {
                  assessment: { type: Type.STRING, description: "General assessment of the summary." },
                  suggestions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3 bullet points of actionable suggestions for improvement."
                  },
                  suggestedRewrite: { type: Type.STRING, description: "A high-impact, polished alternative summary version." }
                },
                required: ["assessment", "suggestions", "suggestedRewrite"]
              },
              experienceFeedback: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING, description: "The exact ID of the experience item." },
                    company: { type: Type.STRING, description: "Company name." },
                    role: { type: Type.STRING, description: "Role name." },
                    assessment: { type: Type.STRING, description: "What is good or needs work in this description." },
                    suggestions: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                      description: "Actionable ways to add metrics, strong action verbs, or improve phrasing."
                    },
                    suggestedRewrite: { type: Type.STRING, description: "A rewritten, high-impact version of this experience description." }
                  },
                  required: ["id", "assessment", "suggestions", "suggestedRewrite"]
                }
              }
            },
            required: ["score", "summaryFeedback", "experienceFeedback"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("Empty response received from Gemini.");
      }

      const feedback = JSON.parse(responseText);
      res.json(feedback);
    } catch (err: any) {
      console.error("Resume health check error:", err);
      res.status(500).json({ error: err.message || "Failed to generate health check report." });
    }
  });

  // --- Generate Cover Letter API ---
  app.post("/api/jobs/generate-cover-letter", authenticateUser, async (req: any, res) => {
    try {
      const { resumeData, job } = req.body;
      if (!resumeData || !job) {
        return res.status(400).json({ error: "Missing resumeData or job details in request." });
      }

      let ai;
      try {
        ai = getAiClient();
      } catch (err: any) {
        return res.status(500).json({ 
          error: "Gemini API key is missing. Please configure your GEMINI_API_KEY in Settings > Secrets to enable Cover Letter Generation." 
        });
      }

      const prompt = `
You are an expert executive coach and master technical resume writer. Generate a personalized, highly persuasive, and professional cover letter for the following job and applicant.

JOB DETAILS:
Role: ${job.title}
Company: ${job.company}
Description:
"${job.description}"

APPLICANT DETAILS:
Name: ${resumeData.basics.name || 'Applicant Name'}
Email: ${resumeData.basics.email || 'applicant@example.com'}
Phone: ${resumeData.basics.phone || ''}
LinkedIn: ${resumeData.basics.linkedin || ''}
GitHub: ${resumeData.basics.github || ''}
Summary: "${resumeData.basics.summary || ''}"

EXPERIENCES:
${(resumeData.experience || []).map((exp: any) => `
- ${exp.role} at ${exp.company} (${exp.duration || 'N/A'})
  Description: ${exp.description || ''}
`).join('\n')}

EDUCATION:
${(resumeData.education || []).map((edu: any) => `
- ${edu.degree} from ${edu.school} (Year: ${edu.year || 'N/A'})
`).join('\n')}

SKILLS:
${(resumeData.skills || []).join(', ')}

Structure the letter professionally:
1. Contact Header details at the top.
2. Formal date and hiring manager greeting (or generic professional greeting if name not known).
3. Catchy opening paragraph showing enthusiasm and alignment with ${job.company}.
4. Body paragraph(s) highlighting matching achievements, skills, and background. Show (not just tell) why the applicant's experience is perfect for the job requirements.
5. Polite, action-driven closing paragraph with a call to action.
6. Formal professional sign-off (e.g. "Sincerely," followed by the applicant's name).

Ensure the letter is concise, compelling, and free of generic filler words. Do not wrap the output in markdown headers unless helpful, just return a beautifully written professional text letter.
`;

      const response = await generateContentWithRetry(ai, {
        model: "gemini-3.5-flash",
        contents: prompt
      });

      const text = response.text;
      if (!text) {
        throw new Error("Empty response received from Gemini.");
      }

      res.json({ coverLetter: text });
    } catch (err: any) {
      console.error("Cover letter generation error:", err);
      res.status(500).json({ error: err.message || "Failed to generate cover letter." });
    }
  });

  // Serve static assets
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
