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
  institutionUrl?: string;
  address: string;
  phone: string;
  email: string;
  linkedinUrl: string;
  facebookUrl?: string;
  homepageUrl?: string;
  summary: string;
}

export interface ExperienceItem {
  position: string;
  organization: string;
  duration: string;
  project: string;
  sponsor: string;
  pi: string;
}

export interface PublicationItem {
  number: string;
  citation: string;
}

export interface RecentWorkItem {
  id: string;
  title: string;
  venue: string;
  imageUrl: string;
}

export interface EducationItem {
  degree: string;
  subject?: string;
  department?: string;
  departmentUrl?: string;
  board?: string;
  institution: string;
  institutionUrl?: string;
}

export interface ReferenceItem {
  number: string;
  name: string;
  photoUrl?: string;
  googleScholarUrl?: string;
  researchGateUrl?: string;
  orcidUrl?: string;
  webOfScienceUrl?: string;
  linkedinUrl?: string;
  title: string;
  department: string;
  institution: string;
  email: string;
  phone: string;
}

export interface PortfolioData {
  meta: PortfolioMeta;
  profile: PortfolioProfile;
  experience: ExperienceItem[];
  publications: PublicationItem[];
  recentWork?: RecentWorkItem[];
  education: EducationItem[];
  softwareSkills: string[];
  programmingLanguages: string[];
  references: ReferenceItem[];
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
  references: raw.references.map((ref) => ({
    ...ref,
    photoUrl: ref.photoUrl ? resolveAssetPath(ref.photoUrl) : undefined,
  })),
  recentWork: (raw.recentWork || []).map((item) => ({
    ...item,
    imageUrl: resolveAssetPath(item.imageUrl),
  })),
};
