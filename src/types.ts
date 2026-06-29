export interface Basics {
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  github: string;
  summary: string;
}

export interface Education {
  id: string;
  degree: string;
  school: string;
  year: string;
  description: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  duration: string;
  description: string;
}

export interface ResumeData {
  basics: Basics;
  education: Education[];
  experience: Experience[];
  skills: string[];
  selectedTemplate: 'modern' | 'minimal' | 'classic' | 'editorial';
}

export interface User {
  email: string;
}

export interface SummaryFeedback {
  assessment: string;
  suggestions: string[];
  suggestedRewrite: string;
}

export interface ExperienceItemFeedback {
  id: string;
  company: string;
  role: string;
  assessment: string;
  suggestions: string[];
  suggestedRewrite: string;
}

export interface HealthCheckResponse {
  score: number;
  summaryFeedback: SummaryFeedback;
  experienceFeedback: ExperienceItemFeedback[];
}

export interface Job {
  id: string;
  title: string;
  company: string;
  logoBg: string;
  logoText: string;
  location: string;
  locationType: 'Remote' | 'On-site' | 'Hybrid';
  jobType: 'Full-time' | 'Part-time' | 'Contract';
  experienceLevel: 'Entry' | 'Mid' | 'Senior';
  salaryRange?: string;
  description: string;
  requiredSkills: string[];
  educationRequirement: 'Bachelors' | 'Masters' | 'PhD' | 'Any';
}

export interface JobMatchResult {
  job: Job;
  score: number; // 0-100
  matchingSkills: string[];
  missingSkills: string[];
  experienceMatchScore: number; // 0-100
  educationMatch: boolean;
}

export interface ReviewerComment {
  id: string;
  section: 'summary' | 'experience' | 'education' | 'skills' | 'basics';
  targetId?: string; // e.g., experience id
  reviewerEmail: string;
  reviewerName: string;
  comment: string;
  suggestedText?: string; // Optional recommended replacement text
}


