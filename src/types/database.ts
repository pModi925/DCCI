export type NoticeCategory = 'Notice' | 'Memorandum' | 'Letter' | 'Result' | 'Event';
export type NoticeLanguage = 'en' | 'hi';

export type MemberCategory = 'Life' | 'General' | 'Corporate' | 'Patron' | 'Affiliated';

export type GrievanceStatus = 'Pending' | 'In Review' | 'Resolved';

export type GalleryCategory = 'Events' | 'Delegations' | 'Press' | 'Video';
export type GalleryMediaType = 'image' | 'video';

export interface SiteSettingsMap {
  hero_headline: string;
  hero_subheadline: string;
  official_phone: string;
  official_email: string;
  office_hours: string;
  announcement_banner: string;
  address: string;
  affiliation_no: string;
  affiliation_body: string;
  president_note_title?: string;
}

export interface SiteSettingRow {
  key: string;
  value: unknown;
  updated_at?: string;
}

export interface Notice {
  id: string;
  title: string;
  description: string;
  category: NoticeCategory;
  language: NoticeLanguage;
  pdf_url: string | null;
  file_size_bytes?: number | null;
  published_date: string;
  is_pinned: boolean;
  created_at: string;
}

export interface Member {
  id: string;
  serial_no: number;
  name: string;
  firm_name: string;
  mobile: string;
  category: MemberCategory;
  annual_fee_paid: boolean;
  joined_year: number;
}

export interface Grievance {
  id: string;
  ticket_id: string;
  member_name: string;
  firm_name: string;
  mobile: string;
  email: string;
  subject: string;
  description: string;
  status: GrievanceStatus;
  admin_notes: string;
  created_at: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  media_url: string;
  media_type: GalleryMediaType;
  event_date: string;
}

export interface LeadershipMember {
  id: string;
  name: string;
  role: string;
  message: string;
  photo_url: string | null;
  display_order: number;
}

export interface MembershipApplicationInput {
  applicant_name: string;
  firm_name: string;
  mobile: string;
  email: string;
  category: MemberCategory;
  gst_or_reg_no?: string;
  business_address: string;
  business_nature: string;
}

export interface MembershipApplicationRecord extends MembershipApplicationInput {
  id: string;
  application_ref: string;
  status: 'Submitted' | 'Under Verification' | 'Approved';
  created_at: string;
}

export interface PortalBootstrapData {
  settings: SiteSettingsMap;
  notices: Notice[];
  members: Member[];
  gallery: GalleryItem[];
  leadership: LeadershipMember[];
  isMockMode: boolean;
}
