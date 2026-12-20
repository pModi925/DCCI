import {
  DEFAULT_SITE_SETTINGS,
  SEED_APPLICATIONS,
  SEED_GALLERY,
  SEED_GRIEVANCES,
  SEED_LEADERSHIP,
  SEED_MEMBERS,
  SEED_NOTICES,
} from './seed-data';
import type {
  GalleryItem,
  Grievance,
  LeadershipMember,
  Member,
  MembershipApplicationRecord,
  Notice,
  SiteSettingsMap,
} from '@/types/database';

export interface MockUploadedFile {
  id: string;
  filename: string;
  contentType: string;
  buffer: Buffer;
}

interface MockStoreState {
  settings: SiteSettingsMap;
  notices: Notice[];
  members: Member[];
  grievances: Grievance[];
  gallery: GalleryItem[];
  leadership: LeadershipMember[];
  applications: MembershipApplicationRecord[];
  files: Map<string, MockUploadedFile>;
}

const globalForStore = globalThis as unknown as {
  __dcciMockStore?: MockStoreState;
};

function createInitialStore(): MockStoreState {
  return {
    settings: { ...DEFAULT_SITE_SETTINGS },
    notices: SEED_NOTICES.map((n) => ({ ...n })),
    members: SEED_MEMBERS.map((m) => ({ ...m })),
    grievances: SEED_GRIEVANCES.map((g) => ({ ...g })),
    gallery: SEED_GALLERY.map((item) => ({ ...item })),
    leadership: SEED_LEADERSHIP.map((l) => ({ ...l })),
    applications: [...SEED_APPLICATIONS],
    files: new Map<string, MockUploadedFile>(),
  };
}

export function getMockStore(): MockStoreState {
  if (!globalForStore.__dcciMockStore) {
    globalForStore.__dcciMockStore = createInitialStore();
  }
  return globalForStore.__dcciMockStore;
}
