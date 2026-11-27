import portfolioRaw from './portfolio.json';

export interface PortfolioMeta {
  githubRepoUrl: string;
  editFilePath: string;
  resumePdfUrl: string;
  resumeDownloadFilename: string;
  highlightedAuthor: string;
}

export interface PortfolioProfile {
  name: string;
  photoUrl: string;
  role: string;
  institution: string;
  address: string;
  phone: string;
  email: string;
  linkedinUrl: string;
  about: string;
}

export interface ExperienceItem {
  organization: string;
  duration: string;
  position: string;
  project: string;
  sponsor: string;
  pi: string;
}

export interface PublicationItem {
  number: string;
  citation: string;
}

export interface EducationItem {
  degree: string;
  subject?: string;
  board?: string;
  institution: string;
}

export interface PortfolioData {
  meta: PortfolioMeta;
  profile: PortfolioProfile;
  experience: ExperienceItem[];
  publications: PublicationItem[];
  education: EducationItem[];
  softwareSkills: string[];
}

export const portfolioData: PortfolioData = portfolioRaw as PortfolioData;
