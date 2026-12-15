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
  quickStart?: Localized;
  features?: { title: Localized; text: Localized }[];
  requirements?: Localized;
  dataSource?: { name: string; url: string };
  installation?: Localized;
  limitations?: Localized;
  portraitScreens?: boolean;
  screenshots: { file: string; width: number; height: number; caption: Localized }[];
  video?: { file: string; width: number; height: number };
  releases: LabRelease[];
  development?: { date: string; text: Localized }[];
};

export type LabId = keyof typeof data;
export const labIds = Object.keys(data) as LabId[];
export const labs: Record<LabId, LabProject> = data;
export const labRoute = (id: LabId) => `labs/${id}`;
export const labReleases = (id: LabId) => labs[id].releases.toSorted((a, b) => b.date.localeCompare(a.date));
