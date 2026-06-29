import { ResumeData, Job, JobMatchResult } from '../types';

/**
 * Normalizes text to make keyword searches robust (lowercased, removed punctuation)
 */
function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Checks if a specific skill is mentioned in a text block
 */
function isSkillInText(skill: string, text: string): boolean {
  const normalizedSkill = skill.toLowerCase().trim();
  const normalizedTextVal = normalizeText(text);

  if (!normalizedSkill || !normalizedTextVal) return false;

  // Exact word boundary matching for the skill
  // Handles special chars in skills like Node.js, C++, React Native
  const escapedSkill = normalizedSkill.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
  
  // Look for the skill with word boundaries or start/end of string
  // To handle C++, we can't use \b since + is a non-word char. We can do lookarounds or simple bounds
  const regex = new RegExp(`(?:^|\\s|[^a-zA-Z0-9#+])(${escapedSkill})(?:$|\\s|[^a-zA-Z0-9#+])`, 'i');
  return regex.test(normalizedTextVal);
}

export function calculateJobMatches(resumeData: ResumeData, jobs: Job[]): JobMatchResult[] {
  // 1. Gather all candidate skills
  const explicitSkills = (resumeData.skills || []).map(s => s.toLowerCase().trim());
  const experienceTexts = (resumeData.experience || []).map(exp => 
    `${exp.role} ${exp.company} ${exp.description}`
  ).join(' ');
  const educationTexts = (resumeData.education || []).map(edu => 
    `${edu.degree} ${edu.school} ${edu.description}`
  ).join(' ');
  const summaryText = resumeData.basics.summary || '';

  const fullResumeContext = `${experienceTexts} ${educationTexts} ${summaryText}`;

  // Helper to check if candidate possesses a skill
  const hasSkill = (skill: string): boolean => {
    const lowerSkill = skill.toLowerCase().trim();
    // Check explicit skills
    if (explicitSkills.includes(lowerSkill)) return true;
    
    // Check if listed inside explicit skills as a substring (e.g. "React JS" matches "React")
    if (explicitSkills.some(es => es.includes(lowerSkill) || lowerSkill.includes(es))) return true;

    // Check textual context
    return isSkillInText(skill, fullResumeContext);
  };

  // 2. Evaluate education level of the user
  let hasDegree = false;
  let hasMaster = false;
  let hasPhD = false;

  const allEducationString = (resumeData.education || []).map(edu => edu.degree).join(' ').toLowerCase();
  
  if (allEducationString.includes('phd') || allEducationString.includes('ph.d') || allEducationString.includes('doctor')) {
    hasPhD = true;
    hasMaster = true;
    hasDegree = true;
  } else if (allEducationString.includes('master') || allEducationString.includes('m.s') || allEducationString.includes('ms') || allEducationString.includes('mba')) {
    hasMaster = true;
    hasDegree = true;
  } else if (
    allEducationString.includes('bachelor') || 
    allEducationString.includes('b.s') || 
    allEducationString.includes('bs') || 
    allEducationString.includes('b.a') || 
    allEducationString.includes('ba') || 
    allEducationString.includes('degree') ||
    resumeData.education.length > 0 // Default to matching bachelors if they have any listed degree
  ) {
    hasDegree = true;
  }

  // 3. Evaluate candidate experience level and count
  const experiencesCount = resumeData.experience?.length || 0;
  const isSeniorCandidate = (resumeData.experience || []).some(exp => {
    const roleLower = exp.role.toLowerCase();
    return roleLower.includes('senior') || 
           roleLower.includes('lead') || 
           roleLower.includes('principal') || 
           roleLower.includes('architect') || 
           roleLower.includes('manager') || 
           roleLower.includes('director');
  });

  return jobs.map(job => {
    // Skills match calculation
    const matchingSkills: string[] = [];
    const missingSkills: string[] = [];

    job.requiredSkills.forEach(skill => {
      if (hasSkill(skill)) {
        matchingSkills.push(skill);
      } else {
        missingSkills.push(skill);
      }
    });

    const skillsCount = job.requiredSkills.length;
    const skillsRatio = skillsCount > 0 ? (matchingSkills.length / skillsCount) : 1;

    // Experience matching
    let experienceMatchScore = 50; // default baseline
    if (job.experienceLevel === 'Entry') {
      experienceMatchScore = experiencesCount > 0 ? 95 : 60;
    } else if (job.experienceLevel === 'Mid') {
      if (experiencesCount >= 2 || isSeniorCandidate) {
        experienceMatchScore = 95;
      } else if (experiencesCount === 1) {
        experienceMatchScore = 80;
      } else {
        experienceMatchScore = 40;
      }
    } else if (job.experienceLevel === 'Senior') {
      if (isSeniorCandidate && experiencesCount >= 2) {
        experienceMatchScore = 100;
      } else if (isSeniorCandidate) {
        experienceMatchScore = 85;
      } else if (experiencesCount >= 3) {
        experienceMatchScore = 80;
      } else if (experiencesCount > 0) {
        experienceMatchScore = 55;
      } else {
        experienceMatchScore = 20;
      }
    }

    // Education matching
    let educationMatch = false;
    if (job.educationRequirement === 'Any') {
      educationMatch = true;
    } else if (job.educationRequirement === 'Bachelors') {
      educationMatch = hasDegree;
    } else if (job.educationRequirement === 'Masters') {
      educationMatch = hasMaster;
    } else if (job.educationRequirement === 'PhD') {
      educationMatch = hasPhD;
    }

    // Blend the values into an overall score out of 100
    // If the candidate has 0 elements in resume, let's keep the score appropriately low to motivate filling it in
    const isResumeEmpty = !resumeData.basics.name && experiencesCount === 0 && resumeData.skills.length === 0;
    
    let score = 0;
    if (!isResumeEmpty) {
      const skillsWeight = 0.65;
      const experienceWeight = 0.25;
      const educationWeight = 0.10;

      const skillsScore = skillsRatio * 100;
      const eduScore = educationMatch ? 100 : 30;

      score = Math.round(
        (skillsScore * skillsWeight) + 
        (experienceMatchScore * experienceWeight) + 
        (eduScore * educationWeight)
      );

      // Clamp score between 10 and 99. (We reserve 100% for perfect matches, or just let it hit 100)
      score = Math.max(15, Math.min(100, score));
    } else {
      // Empty resume gets a low baseline score
      score = Math.round(20 + (job.experienceLevel === 'Entry' ? 15 : 0));
    }

    return {
      job,
      score,
      matchingSkills,
      missingSkills,
      experienceMatchScore,
      educationMatch
    };
  });
}
