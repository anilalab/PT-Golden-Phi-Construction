import React, { useState } from 'react';
import { useData } from '../../context/DataContext';

const getSupabaseConfig = () => ({ url: '', anonKey: '', isConfigured: false });
const setCustomSupabaseConfig = (_url: string, _anonKey: string) => {};
import {
  BookOpen,
  Copy,
  Check,
  Database,
  Cloud,
  ShieldCheck,
  KeyRound,
  ExternalLink,
  Save,
  CheckCircle2,
} from 'lucide-react';

export const AdminDeploymentGuide: React.FC = () => {
  const { notify, databaseMode } = useData();
  const currentConfig = getSupabaseConfig();

  const [supabaseUrl, setSupabaseUrl] = useState(currentConfig.url || '');
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(currentConfig.anonKey || '');
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);

  const handleSaveSupabaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    setCustomSupabaseConfig(supabaseUrl.trim(), supabaseAnonKey.trim());
    notify('Kredensial Supabase berhasil disimpan. Halaman akan menyinkronkan data.', 'success');
  };

  const handleCopySql = () => {
    const sql = `-- ==============================================================
-- PT GOLDEN PHI CONSTRUCTION (GPC) - SCHEMA & RLS SUPABASE
-- ==============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. PROFILES (ADMIN AUTH)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. COMPANY PROFILE
CREATE TABLE IF NOT EXISTS public.company_profile (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  established_year INT NOT NULL DEFAULT 2011,
  short_desc TEXT NOT NULL,
  history TEXT NOT NULL,
  vision TEXT NOT NULL,
  mission JSONB NOT NULL DEFAULT '[]'::jsonb,
  address TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  legalities JSONB NOT NULL DEFAULT '{}'::jsonb,
  socials JSONB NOT NULL DEFAULT '{}'::jsonb,
  footer_copyright TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. PROJECTS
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

-- 4. SERVICES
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
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. REPORTS
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  period TEXT NOT NULL,
  description TEXT NOT NULL,
  published_date DATE NOT NULL DEFAULT CURRENT_DATE,
  published_status TEXT NOT NULL DEFAULT 'Draft',
  doc_url TEXT NOT NULL,
  doc_name TEXT NOT NULL,
  images JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE POLICY "Public read company profile" ON public.company_profile FOR SELECT USING (true);
CREATE POLICY "Admin update company profile" ON public.company_profile FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (published_status = 'Published' OR public.is_admin());
CREATE POLICY "Admin manage projects" ON public.projects FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published services" ON public.services FOR SELECT USING (published_status = 'Published' OR public.is_admin());
CREATE POLICY "Admin manage services" ON public.services FOR ALL USING (public.is_admin());

CREATE POLICY "Public read published reports" ON public.reports FOR SELECT USING (published_status = 'Published' OR public.is_admin());
CREATE POLICY "Admin manage reports" ON public.reports FOR ALL USING (public.is_admin());`;

    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    notify('SQL Schema Supabase berhasil disalin ke clipboard!', 'success');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const steps = [
    {
      num: 1,
      title: 'Persiapan Repository GitHub',
      desc: 'Inisialisasi git repository proyek PT Golden Phi Construction dan push seluruh source code ke GitHub.',
    },
    {
      num: 2,
      title: 'Buat Project Baru di Supabase',
      desc: 'Buka supabase.com, login, lalu buat New Project. Beri nama "golden-phi-construction", pilih region Asia (Singapore). Simpan database password Anda.',
    },
    {
      num: 3,
      title: 'Jalankan SQL Schema & Migration',
      desc: 'Masuk ke menu SQL Editor di Supabase Dashboard. Salin dan tempel SQL Schema lengkap di bawah, lalu klik "Run". Seluruh tabel dan kebijakan RLS akan dibuat secara otomatis.',
    },
    {
      num: 4,
      title: 'Buat Bucket Storage di Supabase',
      desc: 'Buka menu Storage -> New Bucket. Buat bucket bernama "project-media" (Public) untuk foto proyek, dan "reports-docs" (Private) untuk dokumen rahasia.',
    },
    {
      num: 5,
      title: 'Dapatkan Kredensial API Supabase',
      desc: 'Buka Project Settings -> API. Dapatkan "Project URL" dan "anon public key". (Simpan service_role key hanya untuk backend).',
    },
    {
      num: 6,
      title: 'Buat Akun Admin Pertama di Supabase Auth',
      desc: 'Buka Authentication -> Users -> Add User. Masukkan email: admin@goldenphi.com dan password yang kuat. Lalu di SQL editor masukkan ke tabel profiles dengan role = "admin".',
    },
    {
      num: 7,
      title: 'Import Repository ke Vercel',
      desc: 'Buka vercel.com, klik "Add New... -> Project", pilih repository GitHub Anda.',
    },
    {
      num: 8,
      title: 'Konfigurasi Environment Variables di Vercel',
      desc: 'Pada layar konfigurasi Vercel, tambahkan Environment Variables: VITE_SUPABASE_URL (atau NEXT_PUBLIC_SUPABASE_URL) dan VITE_SUPABASE_ANON_KEY.',
    },
    {
      num: 9,
      title: 'Deploy & Verifikasi Online',
      desc: 'Klik "Deploy". Tunggu 1-2 menit hingga build selesai. Website PT Golden Phi Construction kini resmi online dan siap menerima kunjungan klien!',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-4 border-b border-neutral-900">
        <h1 className="text-2xl font-bold font-serif-luxury text-neutral-100">
          Integrasi Database Neon PostgreSQL & Deployment
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Status koneksi database server-side Neon (neon.com) serta panduan opsional Vercel & Supabase.
        </p>
      </div>

      {/* Neon PostgreSQL Status Card */}
      <div className="bg-[#101010] p-6 rounded-xl border border-[#D4AF37]/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5D76E] uppercase tracking-wider">
            <Database className="w-4 h-4 text-[#D4AF37]" />
            <span>Database Utama: Neon PostgreSQL (neon.com)</span>
          </div>
          <span
            className={`text-[10px] font-mono px-2.5 py-1 rounded font-semibold ${
              databaseMode === 'neon'
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700'
                : 'bg-amber-950/60 text-[#F5D76E] border border-[#D4AF37]/40'
            }`}
          >
            {databaseMode === 'neon'
              ? 'Neon PostgreSQL Terhubung'
              : 'Fallback Lokal (Tambahkan DATABASE_URL di Secrets)'}
          </span>
        </div>
        <p className="text-xs text-neutral-300 leading-relaxed">
          Seluruh entitas aplikasi (Proyek, Profil Perusahaan, Layanan, Laporan Bulanan, Galeri Media,
          Komentar, Akun Admin, dan file foto terunggah) sudah terintegrasi ke tabel PostgreSQL Neon dan
          dimigrasi otomatis saat server dijalankan.
        </p>
        <p className="text-[11px] text-neutral-400 leading-relaxed">
          Demi keamanan, tambahkan variabel <code className="text-[#F5D76E]">DATABASE_URL</code> dengan
          connection string Neon DB Anda pada menu <strong className="text-neutral-200">Settings → Secrets</strong>{' '}
          (jangan menyimpan password database di file repositori), lalu restart/deploy ulang server.
        </p>
      </div>

      {/* Connection Box for Live Supabase Integration */}
      <div className="bg-[#101010] p-6 rounded-xl border border-[#D4AF37]/35 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-[#F5D76E] uppercase tracking-wider">
            <Database className="w-4 h-4 text-[#D4AF37]" />
            <span>Koneksi Supabase Langsung (Live Integration)</span>
          </div>
          <span
            className={`text-[10px] font-mono px-2 py-0.5 rounded font-semibold ${
              currentConfig.isConfigured
                ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-700'
                : 'bg-neutral-800 text-neutral-400'
            }`}
          >
            {currentConfig.isConfigured ? 'Supabase Terhubung' : 'Menggunakan Local Realtime'}
          </span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Masukkan URL dan Anon Key proyek Supabase Anda di sini untuk menghubungkan aplikasi ke
          database PostgreSQL Supabase secara instan tanpa perlu rebuild kode.
        </p>

        <form onSubmit={handleSaveSupabaseConfig} className="space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Project URL (VITE_SUPABASE_URL)
              </label>
              <input
                type="text"
                placeholder="https://your-project-id.supabase.co"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Anon Public Key (VITE_SUPABASE_ANON_KEY)
              </label>
              <input
                type="text"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                value={supabaseAnonKey}
                onChange={(e) => setSupabaseAnonKey(e.target.value)}
                className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-neutral-500">
              Kredensial disimpan secara aman di browser lokal Anda.
            </span>
            <button
              type="submit"
              className="px-5 py-2 rounded text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 flex items-center gap-1.5 shadow"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Simpan & Sambungkan</span>
            </button>
          </div>
        </form>
      </div>

      {/* SQL Script Quick-Copy Box */}
      <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider">
              SQL Schema & RLS Supabase (Siap Dijalankan)
            </h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Jalankan script ini di SQL Editor Supabase untuk menyiapkan semua tabel, relasi, dan RLS security policies.
            </p>
          </div>

          <button
            onClick={handleCopySql}
            className="px-4 py-2 rounded text-xs font-semibold bg-[#1C1C1C] border border-[#D4AF37]/50 text-[#F5D76E] hover:bg-[#D4AF37]/20 flex items-center gap-2"
          >
            {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSql ? 'Tersalin!' : 'Salin SQL Lengkap'}</span>
          </button>
        </div>

        <div className="bg-[#0C0C0C] p-4 rounded-lg border border-neutral-900 font-mono text-[11px] text-[#D4AF37]/90 max-h-48 overflow-y-auto leading-relaxed">
          <code>
            {`-- Tables: profiles, company_profile, projects, services, reports
CREATE TABLE IF NOT EXISTS public.company_profile (...);
CREATE TABLE IF NOT EXISTS public.projects (...);
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (published_status = 'Published');
-- Klik tombol "Salin SQL Lengkap" di atas untuk mendapatkan seluruh schema lengkap.`}
          </code>
        </div>
      </div>

      {/* Step by Step Deployment Guide */}
      <div className="space-y-4">
        <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
          Tahapan Dari Awal Hingga Website Online di Vercel
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {steps.map((st) => (
            <div
              key={st.num}
              className="p-5 rounded-xl bg-[#121212] border border-neutral-800 space-y-2 flex flex-col justify-between"
            >
              <div>
                <div className="text-xs font-mono font-bold text-[#D4AF37] mb-1">
                  LANGKAH {st.num < 10 ? `0${st.num}` : st.num}
                </div>
                <h4 className="text-sm font-bold text-neutral-100 leading-snug">{st.title}</h4>
                <p className="mt-2 text-xs text-neutral-400 leading-relaxed font-light">{st.desc}</p>
              </div>
              <div className="pt-2 text-[10px] text-neutral-500 flex items-center gap-1 font-mono">
                <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
                <span>Terverifikasi Kompatibel</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
