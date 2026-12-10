import React from 'react';
import { useData } from '../context/DataContext';
import { SafeImage } from '../components/SafeImage';
import {
  Building2,
  Hammer,
  Compass,
  Zap,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Clock,
  ShieldCheck,
} from 'lucide-react';

interface ServicesPageProps {
  onNavigate: (page: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  const { services, companyProfile } = useData();

  const publishedServices = services.filter((s) => s.published_status === 'Published');

  const getServiceIcon = (name: string) => {
    switch (name) {
      case 'Building2':
        return <Building2 className="w-6 h-6 text-[#F5D76E]" />;
      case 'Home':
        return <Hammer className="w-6 h-6 text-[#F5D76E]" />;
      case 'Compass':
        return <Compass className="w-6 h-6 text-[#F5D76E]" />;
      case 'Zap':
        return <Zap className="w-6 h-6 text-[#F5D76E]" />;
      default:
        return <Building2 className="w-6 h-6 text-[#F5D76E]" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header Section */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
            Comprehensive Services
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
            Layanan Rancang Bangun & Kontraktor
          </h1>
          <p className="mt-4 text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto leading-relaxed font-light">
            Solusi satu atap pembangunan hunian mewah, renovasi struktural, desain interior
            eksklusif, serta instalasi sistem mekanikal & elektrikal terstandarisasi.
          </p>
        </div>

        {/* Services List with Detailed Cards */}
        <div className="space-y-12">
          {publishedServices.map((service, index) => {
            const isReversed = index % 2 === 1;
            return (
              <div
                key={service.id}
                className={`grid grid-cols-1 lg:grid-cols-2 gap-8 items-center bg-[#0F0F0F] rounded-2xl border border-[#D4AF37]/20 p-8 sm:p-10 transition-all hover:border-[#D4AF37]/50 ${
                  isReversed ? 'lg:flex-row-reverse' : ''
                }`}
              >
                {/* Media Image Column */}
                <div className={`relative aspect-[4/3] rounded-xl overflow-hidden border border-neutral-800 bg-neutral-900 ${isReversed ? 'lg:order-2' : ''}`}>
                  <SafeImage
                    src={service.image_url}
                    alt={service.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 text-xs text-neutral-300 font-medium">
                    <span className="text-[#F5D76E] font-bold block mb-0.5">
                      Standar Kualitas GPC
                    </span>
                    Pengawasan langsung oleh tim insinyur struktur dan arsitek berlisensi.
                  </div>
                </div>

                {/* Content Column */}
                <div className={`space-y-6 ${isReversed ? 'lg:order-1' : ''}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded bg-[#1A1A1A] border border-[#D4AF37]/40 flex items-center justify-center">
                      {getServiceIcon(service.icon_name)}
                    </div>
                    <div>
                      <span className="text-xs font-mono text-[#D4AF37] uppercase tracking-wider block">
                        {service.category_code}
                      </span>
                      <h2 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
                        {service.title}
                      </h2>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm text-neutral-300 leading-relaxed font-light">
                    {service.full_desc}
                  </p>

                  {/* Features list */}
                  <div className="space-y-2.5 pt-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
                      Cakupan Pekerjaan & Standar Mutu:
                    </div>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-neutral-300">
                      {service.features.map((feat, fIdx) => (
                        <li key={fIdx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Consultation CTA */}
                  <div className="pt-4 flex items-center gap-4">
                    <a
                      href={`https://wa.me/${companyProfile.whatsapp}?text=Halo%20PT%20Golden%20Phi%20Construction,%20saya%20tertarik%20dengan%20layanan%20"${encodeURIComponent(
                        service.title
                      )}".`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-2.5 rounded text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 transition-all flex items-center gap-2 shadow-md"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Konsultasi Layanan Ini</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 4-Step Construction Workflow */}
        <div className="pt-8 space-y-8 border-t border-neutral-900">
          <div className="text-center max-w-2xl mx-auto">
            <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-2">
              Alur Transparan
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold font-serif-luxury text-neutral-100">
              Tahapan Pengerjaan Konstruksi GPC
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-xl bg-[#111111] border border-neutral-800">
              <div className="text-xs font-mono text-[#D4AF37] mb-2 font-bold">01. SURVEI & BRIEF</div>
              <h4 className="text-sm font-bold text-neutral-100 mb-2">Survei Lokasi & Kebutuhan</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Pengukuran lahan, analisis kontur tanah, serta penentuan konsep desain hunian bersama pemilik.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-[#111111] border border-neutral-800">
              <div className="text-xs font-mono text-[#D4AF37] mb-2 font-bold">02. DESAIN & RAB</div>
              <h4 className="text-sm font-bold text-neutral-100 mb-2">3D Render & Anggaran Transparan</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Pembuatan gambar kerja DED, visualisasi 3D photorealistic, dan Rencana Anggaran Biaya (RAB) mengikat.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-[#111111] border border-neutral-800">
              <div className="text-xs font-mono text-[#D4AF37] mb-2 font-bold">03. KONSTRUKSI</div>
              <h4 className="text-sm font-bold text-neutral-100 mb-2">Eksekusi Lapangan & QC</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Pengerjaan struktur sipil, arsitektural, dan instalasi utilitas dengan laporan opname mingguan.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-[#111111] border border-neutral-800">
              <div className="text-xs font-mono text-[#D4AF37] mb-2 font-bold">04. SERAH TERIMA</div>
              <h4 className="text-sm font-bold text-neutral-100 mb-2">Handover & Masa Garansi</h4>
              <p className="text-xs text-neutral-400 leading-relaxed">
                Pemeriksaan akhir bersama klien, serah terima kunci (BAST), serta jaminan pemeliharaan resmi.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
