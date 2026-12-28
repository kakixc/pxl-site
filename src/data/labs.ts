import data from './labs.json';
import type { Locale } from './products';

type Localized = Record<Locale, string>;
type LabRelease = {
  version: string;
  date: string;
  buildDate?: boolean;
  changes: Localized[];
  downloads: { label: Localized; url: string }[];
  sourceLinks?: { label: Localized; url: string }[];
};
type LabProject = {
  name: string;
  description: Localized | null;
  summary?: Localized;
  icon: string | null;
  platforms: string[];
  status?: Localized;
  version?: string;
  storeApp?: number;
  section?: string;
  quickStart?: Localized;
  features?: { title: Localized; text: Localized }[];
  requirements?: Localized;
  installation?: Localized;
  limitations?: Localized;
  portraitScreens?: boolean;
  screenshots: { file: string; width: number; height: number; caption: Localized }[];
  releases: LabRelease[];
  development?: { date: string; text: Localized }[];
};

export type LabId = keyof typeof data;
export const labs: Record<LabId, LabProject> = data;
export const appIds = Object.keys(data) as LabId[];
export const storeProductIds = appIds.filter(id => labs[id].section === 'products');
export const labIds = appIds.filter(id => labs[id].section !== 'products');
export const labRoute = (id: LabId) => `${labs[id].section === 'products' ? 'products' : 'labs'}/${id}`;
export const labReleases = (id: LabId) => labs[id].releases.toSorted((a, b) => b.date.localeCompare(a.date));
