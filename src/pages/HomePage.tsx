import React from 'react';
import { useData } from '../context/DataContext';
import { GPCLogo } from '../components/GPCLogo';
import { RealtimeCommentsSection } from '../components/RealtimeCommentsSection';
import { ClientLogosGrid } from '../components/ClientLogosGrid';
import { ProjectCardImageSlider } from '../components/ProjectCardImageSlider';
import {
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  MapPin,
  Building2,
  Hammer,
  Zap,
  PhoneCall,
  FileCheck,
} from 'lucide-react';

interface HomePageProps {
  onNavigate: (page: string, params?: { projectId?: string }) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { companyProfile, projects, services } = useData();

  // Published projects
  const publishedProjects = projects.filter((p) => p.published_status === 'Published');
  const featuredProjects = publishedProjects.slice(0, 3);
  const completedCount = publishedProjects.filter((p) => p.status === 'Selesai').length;
  const inProgressCount = publishedProjects.filter((p) => p.status === 'Dalam pengerjaan').length;

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[92vh] flex items-center justify-center overflow-hidden border-b border-[#D4AF37]/25">
        {/* Background Image with Dark Contrast Scrim */}
        <div className="absolute inset-0 z-0">
          <img
            src="/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg"
            alt="Proyek Arsitektur Mewah PT Golden Phi Construction"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/85 to-black/50" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(8,8,8,0.7)_100%)]" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center flex flex-col items-center">
          {/* Official GPC Hexagon Emblem */}
          <div className="mb-6 transform hover:scale-105 transition-transform duration-300">
            <GPCLogo variant="badge-minimal" size="sm" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 mb-4 rounded-full bg-[#171717]/80 border border-[#D4AF37]/40 text-[#F5D76E] text-xs font-semibold tracking-wider uppercase">
            <span>PT. Golden Phi Construction</span>
            <span aria-hidden="true">·</span>
            <span>Est. 2011</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-neutral-100 text-wrap-balance leading-tight max-w-4xl">
            Membangun Ruang,{' '}
            <span className="text-gold-gradient block sm:inline">Mewujudkan Impian.</span>
          </h1>

          <p className="mt-6 text-sm sm:text-base lg:text-lg text-neutral-300 max-w-2xl leading-relaxed font-light">
            {companyProfile.short_desc}
          </p>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
            <button
              onClick={() => onNavigate('portofolio')}
              className="w-full sm:w-auto px-8 py-3.5 rounded text-xs sm:text-sm font-bold tracking-wider uppercase text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-[#D4AF37]/20 flex items-center justify-center gap-2"
            >
              <span>Jelajahi Portofolio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('kontak')}
              className="w-full sm:w-auto px-8 py-3.5 rounded text-xs sm:text-sm font-semibold tracking-wider text-neutral-200 bg-[#171717]/90 border border-[#D4AF37]/40 hover:border-[#F5D76E] hover:text-[#F5D76E] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <span>Hubungi Kami</span>
            </button>
          </div>

          {/* Sub-discipline ticker */}
          <div className="mt-12 pt-8 border-t border-neutral-800/80 w-full flex flex-wrap items-center justify-center gap-4 sm:gap-8 text-xs font-medium text-neutral-400">
            <span className="text-neutral-300">Interior Specialist</span>
            <span className="text-[#D4AF37]">·</span>
            <span className="text-neutral-300">Luxury Building Construction</span>
            <span className="text-[#D4AF37]">·</span>
            <span className="text-neutral-300">Home Renovation</span>
            <span className="text-[#D4AF37]">·</span>
            <span className="text-neutral-300">Electrical & Mechanical</span>
          </div>
        </div>
      </section>

      {/* 2. REAL-TIME DATA STATS BAR (Sourced from Real Database) */}
      <section className="bg-[#0C0C0C] border-b border-neutral-900 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-4 border-r border-neutral-800 last:border-none">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#F5D76E] font-serif-luxury tabular-nums">
                {publishedProjects.length}
              </div>
              <div className="text-xs text-neutral-400 mt-1 uppercase tracking-wider">
                Proyek Terpublikasi
              </div>
            </div>
            <div className="p-4 border-r border-neutral-800 last:border-none">
              <div className="text-3xl sm:text-4xl font-extrabold text-neutral-100 font-serif-luxury tabular-nums">
                {completedCount}
              </div>
              <div className="text-xs text-neutral-400 mt-1 uppercase tracking-wider">
                Proyek Selesai
              </div>
            </div>
            <div className="p-4 border-r border-neutral-800 last:border-none">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#D4AF37] font-serif-luxury tabular-nums">
                {inProgressCount}
              </div>
              <div className="text-xs text-neutral-400 mt-1 uppercase tracking-wider">
                Sedang Dikerjakan
              </div>
            </div>
            <div className="p-4">
              <div className="text-3xl sm:text-4xl font-extrabold text-[#F5D76E] font-serif-luxury tabular-nums">
                {services.length}
              </div>
              <div className="text-xs text-neutral-400 mt-1 uppercase tracking-wider">
                Disiplin Layanan
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PROYEK UNGGULAN */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
              Koleksi Karya Arsitektural
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
              Proyek Unggulan Hunian & Komersial
            </h2>
          </div>
          <button
            onClick={() => onNavigate('portofolio')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#F5D76E] hover:text-white transition-colors"
          >
            <span>Lihat Semua Portofolio</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Project Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredProjects.map((project) => (
            <div
              key={project.id}
              onClick={() => onNavigate('proyek-detail', { projectId: project.id })}
              className="group cursor-pointer rounded-lg bg-[#121212] border border-[#D4AF37]/20 hover:border-[#D4AF37]/70 transition-all duration-300 flex flex-col overflow-hidden shadow-lg hover:-translate-y-1"
            >
              {/* Interactive In-Card Photo Slider for THIS project */}
              <ProjectCardImageSlider
                images={
                  project.gallery_images && project.gallery_images.length > 0
                    ? project.gallery_images
                    : [project.cover_image]
                }
                title={project.title}
                category={project.category}
                status={project.status}
                aspectRatioClass="aspect-[4/3]"
              />

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-neutral-400 mb-2">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{project.location}</span>
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>{project.year}</span>
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-neutral-100 group-hover:text-[#F5D76E] transition-colors leading-snug">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 text-xs text-neutral-400 line-clamp-2 leading-relaxed">
                    {project.short_desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-semibold text-[#D4AF37] group-hover:text-[#F5D76E]">
                  <span>Detail Spesifikasi & Foto</span>
                  <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. LAYANAN & BIDANG USAHA GPC */}
      <section className="py-24 bg-[#0B0B0B] border-y border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
              Keahlian Konstruksi Terpadu
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
              Layanan Rancang Bangun & Interior
            </h2>
            <p className="mt-4 text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Mulai dari pondasi hingga finishing interior mewah, seluruh pengerjaan ditangani oleh
              tenaga ahli profesional PT Golden Phi Construction.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {services.map((srv, idx) => (
              <div
                key={srv.id}
                onClick={() => onNavigate('layanan')}
                className="group cursor-pointer p-6 rounded-lg bg-[#141414] border border-[#D4AF37]/20 hover:border-[#D4AF37] transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-12 h-12 rounded bg-[#1F1F1F] border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D76E] mb-5 group-hover:scale-110 transition-transform">
                    {idx === 0 && <Building2 className="w-6 h-6" />}
                    {idx === 1 && <Hammer className="w-6 h-6" />}
                    {idx === 2 && <ShieldCheck className="w-6 h-6" />}
                    {idx === 3 && <Zap className="w-6 h-6" />}
                  </div>
                  <div className="text-xs font-mono text-[#D4AF37] uppercase tracking-wider mb-1">
                    {srv.category_code}
                  </div>
                  <h3 className="text-base font-bold text-neutral-100 group-hover:text-[#F5D76E] transition-colors">
                    {srv.title}
                  </h3>
                  <p className="mt-3 text-xs text-neutral-400 leading-relaxed">
                    {srv.short_desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-800 text-[11px] font-semibold text-[#D4AF37] flex items-center gap-1">
                  <span>Lihat Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. TABEL DATA RESMI & LEGALITAS (Matching Uploaded Image 2) */}
      <section className="py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
            Transparansi & Kepastian Hukum
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
            Data Perusahaan & Legalitas Resmi
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-neutral-400">
            Sesuai dengan dokumen legalitas dan data resmi PT. Golden Phi Construction.
          </p>
        </div>

        {/* Tabel 1: Info Dasar Perusahaan */}
        <div className="overflow-hidden rounded border border-[#D4AF37]/40 mb-6 bg-[#0E0E0E]">
          <div className="divide-y divide-neutral-800">
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Nama Perusahaan
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-medium">
                {companyProfile.name}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Alamat
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-300 sm:col-span-2 flex items-center">
                {companyProfile.address}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Email
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono">
                {companyProfile.email}
              </div>
            </div>
          </div>
        </div>

        {/* Tabel 2: Legalitas Perusahaan */}
        <div className="overflow-hidden rounded border border-[#D4AF37]/40 mb-6 bg-[#0E0E0E]">
          <div className="bg-[#171717] px-5 py-2.5 border-b border-[#D4AF37]/30 text-center font-bold text-xs uppercase tracking-wider text-[#F5D76E]">
            LEGALITAS PERUSAHAAN
          </div>
          <div className="divide-y divide-neutral-800">
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Akta Pendirian
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono">
                {companyProfile.legalities.akta_pendirian}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Pengesahan Menkumham
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono">
                {companyProfile.legalities.pengesahan_menkumham}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Surat Keterangan Terdaftar
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono">
                {companyProfile.legalities.surat_keterangan_terdaftar}
              </div>
            </div>
          </div>
        </div>

        {/* Tabel 3: Daftar Perseroan */}
        <div className="overflow-hidden rounded border border-[#D4AF37]/40 bg-[#0E0E0E]">
          <div className="bg-[#171717] px-5 py-2.5 border-b border-[#D4AF37]/30 text-center font-bold text-xs uppercase tracking-wider text-[#F5D76E]">
            DAFTAR PERSEROAN
          </div>
          <div className="divide-y divide-neutral-800">
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                Surat Pengukuhan Kena Pajak
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono">
                {companyProfile.legalities.sk_pkp}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                NPWP
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono font-bold text-[#F5D76E]">
                {companyProfile.legalities.npwp}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3">
              <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                NIB
              </div>
              <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono font-bold text-[#F5D76E]">
                {companyProfile.legalities.nib}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. KEUNGGULAN GPC */}
      <section className="py-24 bg-[#0B0B0B] border-t border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
              Keunggulan Kami
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
              Why us?
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto">
              6 alasan utama mempercayakan kebutuhan rancang bangun hunian dan perkantoran Anda kepada kami.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {companyProfile.core_values.map((val, idx) => (
              <div
                key={idx}
                className="p-7 rounded-2xl bg-[#111111] border border-neutral-800 hover:border-[#D4AF37]/50 transition-all hover:bg-[#151515] shadow-lg flex flex-col justify-between group"
              >
                <div>
                  <div className="text-xs font-mono text-[#D4AF37] font-semibold mb-3 px-2.5 py-1 rounded bg-[#181818] border border-[#D4AF37]/30 inline-block">
                    {idx + 1}. KEUNGGULAN
                  </div>
                  <h3 className="text-base font-bold text-neutral-100 mb-2 font-serif-luxury group-hover:text-[#F5D76E] transition-colors">{val.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed font-light">{val.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6B. OUR CLIENTS */}
      <section className="py-20 bg-[#0A0A0A] border-t border-neutral-900">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
              Kepercayaan Korporasi
            </div>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
              Our Clients
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400">
              Dipercaya oleh institusi perbankan nasional, korporasi otomotif global, fasilitas kesehatan, dan institusi terkemuka.
            </p>
          </div>

          <ClientLogosGrid />
        </div>
      </section>

      {/* 7. LEAD CONSULTATION CALL TO ACTION */}
      <section className="py-20 bg-gradient-to-b from-[#0F0F0F] to-[#080808] border-t border-[#D4AF37]/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <GPCLogo variant="symbol" size="md" className="mx-auto mb-6" />
          <h2 className="text-2xl sm:text-4xl font-bold text-neutral-100 font-serif-luxury">
            Siap Membangun Hunian Impian Anda?
          </h2>
          <p className="mt-4 text-xs sm:text-sm text-neutral-400 max-w-xl mx-auto leading-relaxed">
            Konsultasikan rencana arsitektur, RAB konstruksi, atau transformasi interior hunian Anda
            langsung bersama tim ahli PT Golden Phi Construction.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <a
              href={`https://wa.me/${companyProfile.whatsapp}?text=Halo%20PT%20Golden%20Phi%20Construction,%20saya%20ingin%20konsultasi%20rancang%20bangun.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-8 py-3.5 rounded text-xs sm:text-sm font-bold tracking-wider uppercase text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/15"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Konsultasi WhatsApp Sekarang</span>
            </a>
            <button
              onClick={() => onNavigate('kontak')}
              className="w-full sm:w-auto px-6 py-3.5 rounded text-xs sm:text-sm font-semibold text-neutral-300 bg-[#171717] border border-neutral-700 hover:border-[#D4AF37] transition-colors"
            >
              Kirim Pesan Rinci
            </button>
          </div>
        </div>
      </section>

      {/* 8. DISKUSI & KOMENTAR REAL-TIME PENGUNJUNG DI BAGIAN BAWAH */}
      <section className="py-16 bg-[#080808] border-t border-neutral-900">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <RealtimeCommentsSection
            targetId="beranda-gpc"
            targetTitle="PT Golden Phi Construction"
          />
        </div>
      </section>
    </div>
  );
};
