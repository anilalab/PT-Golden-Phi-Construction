import React from 'react';
import { GPCLogo } from './GPCLogo';
import { useData } from '../context/DataContext';
import { MapPin, Mail, Phone, Lock, FileText, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { companyProfile } = useData();

  return (
    <footer className="bg-[#050505] border-t border-[#D4AF37]/25 text-neutral-300 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-14 border-b border-neutral-900">
          {/* Column 1: Brand & Tagline */}
          <div className="space-y-4">
            <div
              onDoubleClick={() => onNavigate('admin-login')}
              className="cursor-default select-none inline-block"
              title="PT Golden Phi Construction"
            >
              <GPCLogo variant="horizontal" size="md" />
            </div>
            <p className="text-xs leading-relaxed text-neutral-400 max-w-sm">
              {companyProfile.short_desc}
            </p>
            <div className="pt-2 text-xs text-[#D4AF37] font-medium tracking-wide">
              Interior Specialist · Building · Electrical · Mechanical
            </div>
          </div>

          {/* Column 2: Legalitas Resmi (Verified from GPC Documents) */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
              <span>Legalitas Perusahaan</span>
            </div>
            <div className="space-y-2 text-xs text-neutral-400">
              <div>
                <span className="text-neutral-300 font-medium block">NIB (Nomor Induk Berusaha):</span>
                <span className="font-mono text-[#D4AF37]">{companyProfile.legalities.nib}</span>
              </div>
              <div>
                <span className="text-neutral-300 font-medium block">NPWP Perusahaan:</span>
                <span className="font-mono text-[#D4AF37]">{companyProfile.legalities.npwp}</span>
              </div>
              <div>
                <span className="text-neutral-300 font-medium block">Pengesahan Kemenkumham:</span>
                <span className="text-[11px] text-neutral-400">
                  {companyProfile.legalities.pengesahan_menkumham}
                </span>
              </div>
              <div>
                <span className="text-neutral-300 font-medium block">Akta Pendirian:</span>
                <span className="text-[11px] text-neutral-400">
                  {companyProfile.legalities.akta_pendirian}
                </span>
              </div>
            </div>
          </div>

          {/* Column 3: Navigasi & Layanan */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
              Menu Navigasi
            </div>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => onNavigate('beranda')}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  Beranda
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('tentang')}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  Profil & Sejarah Perusahaan
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('portofolio')}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  Galeri Proyek Rumah
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('layanan')}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  Layanan Rancang Bangun
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('laporan')}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  Dokumentasi & Laporan Publik
                </button>
              </li>
              <li>
                <button
                  onClick={() => onNavigate('kontak')}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  Hubungi Kantor GPC
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Kontak & Alamat Kantor */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F5D76E]">
              Kantor Pusat
            </div>
            <div className="space-y-2.5 text-xs text-neutral-400">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span className="leading-relaxed">{companyProfile.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <a
                  href={`mailto:${companyProfile.email}`}
                  className="hover:text-[#F5D76E] transition-colors"
                >
                  {companyProfile.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>{companyProfile.phone}</span>
              </div>
              <div className="pt-2">
                <a
                  href={`https://wa.me/${companyProfile.whatsapp}?text=Halo%20PT%20Golden%20Phi%20Construction`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded text-[11px] font-semibold bg-[#171717] border border-[#D4AF37]/40 text-[#F5D76E] hover:bg-[#D4AF37]/15 transition-all"
                >
                  <span>Chat WhatsApp Resmi</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Copyright & Stealth Owner Entry */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <div className="flex items-center gap-1.5 select-none">
            {/* Stealth click on copyright symbol triggers owner portal */}
            <button
              onClick={() => onNavigate('admin-login')}
              className="text-neutral-500 hover:text-[#D4AF37] transition-colors focus:outline-none cursor-default"
              title="PT Golden Phi Construction"
            >
              ©
            </button>
            <span>{companyProfile.footer_copyright.replace(/^©\s*/, '')}</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('tentang')}
              className="hover:text-neutral-300 transition-colors"
            >
              Tentang GPC
            </button>
            <button
              onClick={() => onNavigate('laporan')}
              className="hover:text-neutral-300 transition-colors flex items-center gap-1"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Transparansi Mutu</span>
            </button>
            {/* Discreet stealth architectural glyph for owner portal */}
            <button
              onClick={() => onNavigate('admin-login')}
              className="text-neutral-700 hover:text-[#D4AF37]/70 transition-colors focus:outline-none p-1"
              title="Verifikasi Mutu & Sistem"
              aria-label="Akses Sistem"
            >
              ✦
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
