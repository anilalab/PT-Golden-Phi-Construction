export type ProjectCategory =
  | 'Pembangunan rumah'
  | 'Renovasi rumah'
  | 'Interior'
  | 'Bangunan komersial'
  | 'Proyek lainnya';

export type ProjectWorkStatus = 'Perencanaan' | 'Dalam pengerjaan' | 'Selesai';
export type PublicationStatus = 'Draft' | 'Published';

export type ReportCategory =
  | 'Laporan Progres Bulanan'
  | 'Laporan Mutu & QC'
  | 'Laporan Opname & BAST'
  | 'Laporan K3 & Lapangan';

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: ProjectCategory;
  location: string;
  year: number;
  status: ProjectWorkStatus;
  published_status: PublicationStatus;
  short_desc: string;
  full_desc: string;
  cover_image: string;
  gallery_images: string[];
  before_image?: string;
  progress_image?: string;
  after_image?: string;
  land_area?: string;
  building_area?: string;
  client_type?: string;
  created_at: string;
  updated_at: string;
}

export interface Report {
  id: string;
  title: string;
  month: number; // 1 - 12
  month_name: string; // "Januari", "Februari", etc.
  year: number; // 2026, 2025...
  period: string; // e.g. "Maret 2026"
  category: ReportCategory;
  project_id?: string;
  project_name?: string;
  progress_percentage?: number; // Realisasi %
  planned_percentage?: number; // Target Rencana %
  description: string;
  published_date: string;
  published_status: PublicationStatus;
  doc_url: string;
  doc_name: string;
  images: string[];
  created_at: string;
  updated_at: string;
}

export interface MediaImage {
  id: string;
  url: string;
  name: string;
  category: string;
  project_id?: string;
  uploaded_at: string;
  size_kb?: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  slug: string;
  category_code: string;
  short_desc: string;
  full_desc: string;
  features: string[];
  icon_name: string;
  image_url: string;
  published_status: PublicationStatus;
  order_num: number;
}

export interface CompanyLegalities {
  akta_pendirian: string;
  pengesahan_menkumham: string;
  surat_keterangan_terdaftar: string;
  sk_pkp: string;
  npwp: string;
  nib: string;
}

export interface ClientItem {
  id: string;
  name: string;
  category: string;
  subtext?: string;
}

export interface CompanyProfile {
  name: string;
  tagline: string;
  established_year: number;
  short_desc: string;
  history: string;
  vision: string;
  mission: string[];
  why_us: { title: string; desc: string }[];
  core_values: { title: string; desc: string }[];
  clients: ClientItem[];
  address: string;
  email: string;
  phone: string;
  whatsapp: string;
  maps_url: string;
  legalities: CompanyLegalities;
  socials: {
    instagram: string;
    linkedin: string;
    youtube: string;
  };
  footer_copyright: string;
  last_updated: string;
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'superadmin' | 'user';
  name: string;
  password?: string;
  created_at?: string;
  status?: 'active' | 'inactive';
}

