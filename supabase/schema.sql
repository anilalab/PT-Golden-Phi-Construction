-- ==============================================================================
-- PT GOLDEN PHI CONSTRUCTION (GPC) - SUPABASE POSTGRESQL SCHEMA & RLS POLICIES
-- ==============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
DO $$ BEGIN
  CREATE TYPE project_category AS ENUM (
    'Pembangunan rumah',
    'Renovasi rumah',
    'Interior',
    'Bangunan komersial',
    'Proyek lainnya'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE project_work_status AS ENUM (
    'Perencanaan',
    'Dalam pengerjaan',
    'Selesai'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE TYPE publication_status AS ENUM (
    'Draft',
    'Published'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 3. PROFILES TABLE (Supabase Auth Linking & Role-Based Access Control)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 4. COMPANY PROFILE TABLE (Singleton row for real-time company identity)
CREATE TABLE IF NOT EXISTS public.company_profile (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  established_year INT NOT NULL DEFAULT 2011,
  short_desc TEXT NOT NULL,
  history TEXT NOT NULL,
  vision TEXT NOT NULL,
  mission JSONB NOT NULL DEFAULT '[]'::jsonb,
  core_values JSONB NOT NULL DEFAULT '[]'::jsonb,
  address TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  maps_url TEXT NOT NULL DEFAULT '',
  legalities JSONB NOT NULL DEFAULT '{}'::jsonb,
  socials JSONB NOT NULL DEFAULT '{}'::jsonb,
  footer_copyright TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL,
  location TEXT NOT NULL,
  year INT NOT NULL DEFAULT 2026,
  status TEXT NOT NULL DEFAULT 'Dalam pengerjaan',
  published_status TEXT NOT NULL DEFAULT 'Draft',
  short_desc TEXT NOT NULL,
  full_desc TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  before_image TEXT,
  progress_image TEXT,
  after_image TEXT,
  land_area TEXT,
  building_area TEXT,
  client_type TEXT,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 6. PROJECT IMAGES (Detail gallery table with ordering)
CREATE TABLE IF NOT EXISTS public.project_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  image_url TEXT NOT NULL,
  caption TEXT,
  order_index INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 7. SERVICES TABLE
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category_code TEXT NOT NULL,
  short_desc TEXT NOT NULL,
  full_desc TEXT NOT NULL,
  features JSONB NOT NULL DEFAULT '[]'::jsonb,
  icon_name TEXT NOT NULL DEFAULT 'Building2',
  image_url TEXT NOT NULL,
  published_status TEXT NOT NULL DEFAULT 'Published',
  order_num INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 8. REPORTS TABLE (Laporan Bulanan & Mutu Proyek)
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  month INT NOT NULL DEFAULT 1,
  month_name TEXT NOT NULL DEFAULT 'Januari',
  year INT NOT NULL DEFAULT 2026,
  period TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Laporan Progres Bulanan',
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  progress_percentage INT DEFAULT 0,
  planned_percentage INT DEFAULT 0,
  description TEXT NOT NULL,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  published_status TEXT NOT NULL DEFAULT 'Draft',
  doc_url TEXT NOT NULL,
  doc_name TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 9. MEDIA IMAGES TABLE (Perpustakaan Foto & Manajemen Media)
CREATE TABLE IF NOT EXISTS public.media_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  url TEXT NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'proyek',
  project_id UUID REFERENCES public.projects(id) ON DELETE SET NULL,
  size_kb INT,
  uploaded_at DATE NOT NULL DEFAULT CURRENT_DATE
);

-- 10. INDICES
CREATE INDEX IF NOT EXISTS idx_projects_status ON public.projects(status);
CREATE INDEX IF NOT EXISTS idx_projects_published_status ON public.projects(published_status);
CREATE INDEX IF NOT EXISTS idx_projects_category ON public.projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_year ON public.projects(year);
CREATE INDEX IF NOT EXISTS idx_reports_month_year ON public.reports(year, month);
CREATE INDEX IF NOT EXISTS idx_reports_published_status ON public.reports(published_status);
CREATE INDEX IF NOT EXISTS idx_services_published_status ON public.services(published_status);

-- 10. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_images ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current authenticated user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- RLS POLICIES FOR profiles
CREATE POLICY "Public read user profiles"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Admins manage profiles"
  ON public.profiles FOR ALL
  USING (public.is_admin());

-- RLS POLICIES FOR company_profile
CREATE POLICY "Public read company profile"
  ON public.company_profile FOR SELECT
  USING (true);

CREATE POLICY "Admins update company profile"
  ON public.company_profile FOR ALL
  USING (public.is_admin());

-- RLS POLICIES FOR projects
CREATE POLICY "Public read published projects"
  ON public.projects FOR SELECT
  USING (published_status = 'Published' OR public.is_admin());

CREATE POLICY "Admins manage projects"
  ON public.projects FOR ALL
  USING (public.is_admin());

-- RLS POLICIES FOR project_images
CREATE POLICY "Public read project images"
  ON public.project_images FOR SELECT
  USING (true);

CREATE POLICY "Admins manage project images"
  ON public.project_images FOR ALL
  USING (public.is_admin());

-- RLS POLICIES FOR services
CREATE POLICY "Public read published services"
  ON public.services FOR SELECT
  USING (published_status = 'Published' OR public.is_admin());

CREATE POLICY "Admins manage services"
  ON public.services FOR ALL
  USING (public.is_admin());

-- RLS POLICIES FOR reports
CREATE POLICY "Public read published reports"
  ON public.reports FOR SELECT
  USING (published_status = 'Published' OR public.is_admin());

CREATE POLICY "Admins manage reports"
  ON public.reports FOR ALL
  USING (public.is_admin());

-- RLS POLICIES FOR media_images
CREATE POLICY "Public read media images"
  ON public.media_images FOR SELECT
  USING (true);

CREATE POLICY "Admins manage media images"
  ON public.media_images FOR ALL
  USING (public.is_admin());

-- 11. SUPABASE STORAGE BUCKET POLICIES
-- Pastikan membuat bucket di Supabase Storage:
-- - Bucket 'project-media' (Public)
-- - Bucket 'reports-docs' (Private - Restricted to authenticated admin or signed URLs)

-- Policy: Anyone can read project-media
-- INSERT INTO storage.buckets (id, name, public) VALUES ('project-media', 'project-media', true) ON CONFLICT DO NOTHING;
-- INSERT INTO storage.buckets (id, name, public) VALUES ('reports-docs', 'reports-docs', false) ON CONFLICT DO NOTHING;

-- 12. SEED INITIAL DATA (PT Golden Phi Construction)
INSERT INTO public.company_profile (
  name,
  tagline,
  established_year,
  short_desc,
  history,
  vision,
  mission,
  core_values,
  address,
  email,
  phone,
  whatsapp,
  maps_url,
  legalities,
  socials,
  footer_copyright
) VALUES (
  'PT. Golden Phi Construction',
  'Membangun Ruang, Mewujudkan Impian',
  2011,
  'PT. Golden Phi Construction merupakan perusahaan yang bergerak di bidang kontraktor yang memberikan pelayanan pada bidang rancang bangun hunian, perkantoran, renovasi, dan spesialis interior kelas premium.',
  'Berawal dari dedikasi tinggi terhadap presisi rancang bangun sejak tahun 2011, PT. Golden Phi Construction (GPC) tumbuh sebagai kontraktor terpercaya di Indonesia. Terinspirasi oleh konsep Golden Phi (Rasio Emas), kami mengintegrasikan keindahan arsitektur proporsional, kekuatan struktur teknik sipil, serta kenyamanan fungsional ruang hunian berstandar tinggi.',
  'Menjadi mitra kontraktor rancang bangun hunian mewah dan interior specialist terdepan di Indonesia yang terpercaya, berintegritas, dan menjamin standar mutu konstruksi kelas dunia.',
  '["Menyediakan layanan konstruksi dan renovasi hunian dengan standar presisi tinggi, material premium, dan ketepatan waktu.", "Menghadirkan keahlian rancang bangun terpadu mulai dari sipil, arsitektural, interior, hingga instalasi mekanikal dan elektrikal.", "Menjaga transparansi anggaran kerja (RAB) dan komunikasi berkala dengan pemilik hunian sepanjang proses pembangunan.", "Menerapkan prinsip estetika rasio emas untuk menciptakan hunian yang tidak hanya kokoh, namun bernilai seni tinggi."]'::jsonb,
  '[{"title": "Presisi & Estetika Emas", "desc": "Setiap detail sudut dan finishing dieksekusi dengan perhitungan teliti berbasis harmoni rasio emas."}, {"title": "Transparansi & Legalitas", "desc": "Menjamin kepastian hukum dan transparansi spesifikasi material demi perlindungan penuh bagi klien."}, {"title": "Keahlian Multidisiplin", "desc": "Sinergi tim arsitek, insinyur struktur, spesialis interior, serta teknisi mekanikal & elektrikal berpengalaman."}, {"title": "Dedikasi Tanpa Kompromi", "desc": "Pengawasan mutu harian di lapangan untuk memastikan hasil konstruksi melampaui ekspektasi."}]'::jsonb,
  'Jl. Simbang 1 No.45, Kel. Kaliabang Tengah, Kec. Bekasi Utara, Kota Bekasi',
  'goldenphiconstruction@gmail.com',
  '+62 812-8899-7726',
  '6281288997726',
  'https://maps.google.com/?q=Kaliabang+Tengah+Bekasi+Utara',
  '{"akta_pendirian": "No. AHU-542.AH.02.01. Tahun 2011 / Asep Heryanto. SH, MKn", "pengesahan_menkumham": "No. AHU-0024066.AH.01.01. TAHUN 2024", "surat_keterangan_terdaftar": "No.S-7423/KT/KPP.330403/2024", "sk_pkp": "No. S-456/PKP/KPP.330403/2024", "npwp": "20.936.332.4-407.000", "nib": "1604240032594"}'::jsonb,
  '{"instagram": "@goldenphiconstruction", "linkedin": "PT Golden Phi Construction", "youtube": "Golden Phi Construction Official"}'::jsonb,
  '© 2026 PT. Golden Phi Construction. Hak Cipta Dilindungi Undang-Undang.'
) ON CONFLICT DO NOTHING;
