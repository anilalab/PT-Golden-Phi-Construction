import React from 'react';
import { useData } from '../context/DataContext';
import { GPCLogo } from '../components/GPCLogo';
import { ClientLogosGrid } from '../components/ClientLogosGrid';
import { SafeImage } from '../components/SafeImage';
import {
  ShieldCheck,
  CheckCircle2,
  FileText,
  MapPin,
  Mail,
  Phone,
  Target,
  Award,
  Sparkles,
  Building,
  Users,
  CheckSquare,
  Compass,
} from 'lucide-react';

interface AboutPageProps {
  onNavigate: (page: string) => void;
}

export const AboutPage: React.FC<AboutPageProps> = ({ onNavigate }) => {
  const { companyProfile } = useData();

  const whyUsItems = companyProfile.why_us && companyProfile.why_us.length > 0
    ? companyProfile.why_us
    : companyProfile.core_values;

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-24">
        {/* 1. Header & Hero Lockup */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-flex justify-center mb-6">
            <GPCLogo variant="badge" size="md" showTagline />
          </div>
          <div className="inline-block px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
            Company Profile & Overview
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
            Tentang PT Golden Phi Construction
          </h1>
          <p className="mt-4 text-sm sm:text-base text-neutral-400 leading-relaxed font-light">
            {companyProfile.tagline}
          </p>
        </div>

        {/* 2. Section About PT Golden Phi Construction (Menggantikan Filosofi) */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#121212] via-[#0E0E0E] to-[#080808] border border-[#D4AF37]/35 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Left Content Column */}
            <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-between space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#1C1C1C] border border-[#D4AF37]/40 text-xs font-bold uppercase tracking-wider text-[#F5D76E] mb-4">
                  <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Profil Perusahaan</span>
                </div>

                <h2 className="text-2xl sm:text-4xl font-bold font-serif-luxury text-neutral-100 mb-6 leading-tight">
                  About <br />
                  <span className="text-gold-gradient">PT Golden Phi Construction</span>
                </h2>

                <div className="space-y-4 text-xs sm:text-sm text-neutral-300 leading-relaxed font-light">
                  <p>
                    PT. Golden Phi Construction merupakan perusahan yang bergerak di bidang kontraktor yang memberikan pelayanan pada bidang rancang bangun hunian, perkantoran, renovasi, desain interior, mekanikal, elektrikal dan plambing serta konstruksi gedung lainnya.
                  </p>

                  <p>
                    Sebagai perusahaan kontraktor muda yang dapat diandalkan, kami bercita-cita untuk semakin berkembang dengan karya dan inovasi serta membuka wawasan yang lebih kepada generasi muda agar tidak berhenti bermimpi dan berkarya juga trampil dan berdedikasi tinggi untuk mencapai solusi dan hasil akhir yang bernilai.
                  </p>
                </div>
              </div>

              {/* Sign-off */}
              <div className="pt-6 border-t border-neutral-800/80">
                <p className="text-xs text-neutral-400">Hormat kami,</p>
                <p className="text-sm font-bold text-[#F5D76E] font-serif-luxury mt-0.5">
                  PT Golden Phi Construction
                </p>
              </div>
            </div>

            {/* Right Architectural Graphic Frame */}
            <div className="lg:col-span-5 relative min-h-[300px] lg:min-h-full">
              <SafeImage
                src="/images/hero_luxury_modern_mansion_1791637147192.jpg"
                alt="PT Golden Phi Construction Architecture"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0E0E0E] via-transparent to-transparent lg:block hidden" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent lg:hidden" />

              {/* Diagonal accent ribbon representing the brochure design */}
              <div className="absolute top-4 right-4 bg-black/85 backdrop-blur-md border border-[#D4AF37]/50 rounded-xl p-4 shadow-xl">
                <GPCLogo variant="horizontal" size="sm" />
              </div>
            </div>
          </div>
        </section>

        {/* 3. Section Vision & Mission (Visi & Misi Perusahaan) */}
        <section className="space-y-12">
          {/* Vision Card (Sesuai Referensi Gambar Pengguna) */}
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#161616] via-[#101010] to-[#0A0A0A] border border-[#D4AF37]/45 p-8 sm:p-12 shadow-2xl text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#1C1C1C] border border-[#D4AF37]/40 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-4">
              <Compass className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Arah & Cita-Cita</span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-bold text-neutral-100 font-serif-luxury mb-6 tracking-tight">
              Vision
            </h2>

            <p className="text-base sm:text-xl text-neutral-200 leading-relaxed max-w-3xl mx-auto font-light">
              "{companyProfile.vision}"
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs font-medium text-[#D4AF37]">
              <span>PT Golden Phi Construction</span>
              <span>·</span>
              <span>Inovasi, Dedikasi & Keahlian Unggul</span>
            </div>
          </div>

          {/* Mission Header */}
          <div className="text-center max-w-2xl mx-auto pt-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
              <Target className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Komitmen & Arah</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-100 font-serif-luxury">
              Mission
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400">
              Pilar integritas dan dedikasi pelaksanaan dalam setiap karya konstruksi PT Golden Phi.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {companyProfile.mission.map((item, idx) => {
              // Parse title and content if formatted as "Title: Content"
              const parts = item.split(': ');
              const title = parts.length > 1 ? parts[0] : `Misi ${idx + 1}`;
              const desc = parts.length > 1 ? parts.slice(1).join(': ') : item;

              return (
                <div
                  key={idx}
                  className="p-8 rounded-2xl bg-[#101010] border border-neutral-800 hover:border-[#D4AF37]/50 transition-all shadow-lg flex flex-col justify-between group"
                >
                  <div className="space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#181818] border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D76E] shadow group-hover:scale-110 transition-transform">
                      <span className="font-mono font-bold text-sm">0{idx + 1}</span>
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-neutral-100 font-serif-luxury group-hover:text-[#F5D76E] transition-colors">
                      {title}
                    </h3>

                    <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light">
                      {desc}
                    </p>
                  </div>

                  <div className="pt-6 border-t border-neutral-900 mt-6 flex items-center gap-2 text-[11px] text-[#D4AF37]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Prinsip Standar Operasional</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Section Why us? (Mengapa Memilih Kami) */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
              <Award className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Nilai Tambah & Keunggulan</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-100 font-serif-luxury">
              Why us?
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400">
              6 alasan utama mempercayakan kebutuhan rancang bangun dan renovasi Anda kepada kami.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyUsItems.map((val, idx) => (
              <div
                key={idx}
                className="p-7 rounded-2xl bg-[#0F0F0F] border border-neutral-800/90 hover:border-[#D4AF37]/60 transition-all hover:bg-[#141414] shadow-md flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-mono font-bold text-[#D4AF37] tracking-wider px-2.5 py-1 rounded bg-[#1A1A1A] border border-[#D4AF37]/30">
                      {idx + 1}. KEUNGGULAN
                    </span>
                    <CheckSquare className="w-4 h-4 text-neutral-600 group-hover:text-[#F5D76E] transition-colors" />
                  </div>

                  <h3 className="text-base font-bold text-neutral-100 font-serif-luxury mb-2.5 group-hover:text-[#F5D76E] transition-colors">
                    {val.title}
                  </h3>

                  <p className="text-xs text-neutral-300 leading-relaxed font-light">
                    {val.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Section Our Clients (Klien & Mitra Resmi) */}
        <section className="space-y-8 pt-4">
          <div className="text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
              <Users className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>Portofolio Klien</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-neutral-100 font-serif-luxury">
              Our Clients
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-neutral-400">
              Dipercaya oleh institusi perbankan nasional terdepan, manufaktur otomotif global, fasilitas kesehatan terkemuka, dan korporasi properti.
            </p>
          </div>

          <ClientLogosGrid />
        </section>

        {/* 6. Tabel Data Perusahaan & Legalitas Resmi */}
        <section className="space-y-6 pt-4">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
              Kepatuhan & Sertifikasi
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-neutral-100 font-serif-luxury">
              Data Resmi & Dokumen Legalitas
            </h2>
            <p className="mt-2 text-xs text-neutral-400">
              Informasi terverifikasi mengenai badan hukum PT Golden Phi Construction.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 max-w-4xl mx-auto">
            {/* Tabel Identitas */}
            <div className="overflow-hidden rounded-lg border border-[#D4AF37]/40 bg-[#0E0E0E]">
              <div className="divide-y divide-neutral-800">
                <div className="grid grid-cols-1 sm:grid-cols-3">
                  <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                    Nama Perusahaan
                  </div>
                  <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-bold">
                    {companyProfile.name}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3">
                  <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                    Alamat Kantor
                  </div>
                  <div className="px-5 py-3.5 text-xs text-neutral-300 sm:col-span-2 flex items-center">
                    {companyProfile.address}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3">
                  <div className="px-5 py-3.5 bg-[#D4AF37]/20 text-[#F5D76E] font-semibold text-xs border-r border-neutral-800 flex items-center">
                    Email Kontak
                  </div>
                  <div className="px-5 py-3.5 text-xs text-neutral-200 sm:col-span-2 flex items-center font-mono">
                    {companyProfile.email}
                  </div>
                </div>
              </div>
            </div>

            {/* Tabel Legalitas */}
            <div className="overflow-hidden rounded-lg border border-[#D4AF37]/40 bg-[#0E0E0E]">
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

            {/* Tabel Daftar Perseroan */}
            <div className="overflow-hidden rounded-lg border border-[#D4AF37]/40 bg-[#0E0E0E]">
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
          </div>
        </section>

        {/* 7. Contact Office Callout */}
        <section className="p-8 sm:p-10 rounded-2xl bg-gradient-to-r from-[#141414] via-[#101010] to-[#141414] border border-[#D4AF37]/30 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center sm:text-left">
            <h3 className="text-xl font-bold text-neutral-100 font-serif-luxury">
              Konsultasikan Proyek Bersama PT Golden Phi
            </h3>
            <p className="text-xs text-neutral-400">
              Tim arsitek dan konsultan struktur kami siap menyambut Anda.
            </p>
          </div>
          <button
            onClick={() => onNavigate('kontak')}
            className="shrink-0 px-7 py-3.5 rounded-lg text-xs font-bold tracking-wider uppercase text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all shadow-md"
          >
            Hubungi Kantor Kami
          </button>
        </section>
      </div>
    </div>
  );
};
