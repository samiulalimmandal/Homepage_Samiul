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

function resolveAssetPath(path: string): string {
  if (path.startsWith('/') && !path.startsWith('//')) {
    return `.${path}`;
  }
  return path;
}

const raw = portfolioRaw as PortfolioData;

export const portfolioData: PortfolioData = {
  ...raw,
  meta: {
    ...raw.meta,
    resumePdfUrl: resolveAssetPath(raw.meta.resumePdfUrl),
  },
  profile: {
    ...raw.profile,
    photoUrl: resolveAssetPath(raw.profile.photoUrl),
  },
};
