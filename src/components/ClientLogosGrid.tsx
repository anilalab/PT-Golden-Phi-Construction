import React from 'react';
import { Building2, Landmark, Stethoscope, Car, ArrowUpRight } from 'lucide-react';

export const ClientLogosGrid: React.FC<{ className?: string }> = ({ className = '' }) => {
  const clients = [
    {
      no: '01',
      name: 'Bank BNI',
      legalName: 'PT Bank Negara Indonesia (Persero) Tbk',
      category: 'Perbankan Nasional',
      icon: Landmark,
    },
    {
      no: '02',
      name: 'HONDA',
      legalName: 'PT Honda Prospect Motor',
      category: 'Manufaktur & Otomotif',
      icon: Car,
    },
    {
      no: '03',
      name: 'Bank Mandiri',
      legalName: 'PT Bank Mandiri (Persero) Tbk',
      category: 'Perbankan Nasional',
      icon: Landmark,
    },
    {
      no: '04',
      name: 'Rumah Sakit Husada',
      legalName: 'RS Husada Jakarta (Est. 1924)',
      category: 'Fasilitas Layanan Kesehatan',
      icon: Stethoscope,
    },
    {
      no: '05',
      name: 'PT. Swadharma Griyasatya (SGrS)',
      legalName: 'Swadharma Griyasatya Property & Facilities',
      category: 'Pengembang Properti & Gedung',
      icon: Building2,
    },
    {
      no: '06',
      name: 'JEC Eye Hospitals and Clinics',
      legalName: 'Jakarta Eye Center Hospitals',
      category: 'Fasilitas Rumah Sakit Khusus Mata',
      icon: Stethoscope,
    },
    {
      no: '07',
      name: 'MEDITAR Health Clinic',
      legalName: 'Meditar Medical Clinic & Wellness',
      category: 'Klinik Layanan Kesehatan',
      icon: Stethoscope,
    },
    {
      no: '08',
      name: 'Maybank',
      legalName: 'PT Bank Maybank Indonesia Tbk',
      category: 'Perbankan Internasional',
      icon: Landmark,
    },
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {clients.map((client) => {
          const Icon = client.icon;
          return (
            <div
              key={client.no}
              className="p-5 rounded-xl bg-[#111111] border border-neutral-800 hover:border-[#D4AF37]/60 transition-all hover:bg-[#151515] flex flex-col justify-between group shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-[#D4AF37] px-2 py-0.5 rounded bg-[#181818] border border-[#D4AF37]/30">
                    {client.no}
                  </span>
                  <Icon className="w-4 h-4 text-neutral-500 group-hover:text-[#F5D76E] transition-colors" />
                </div>

                <h4 className="text-base sm:text-lg font-bold text-neutral-100 font-serif-luxury group-hover:text-[#F5D76E] transition-colors leading-snug">
                  {client.name}
                </h4>

                <p className="text-[11px] text-neutral-400 mt-1 line-clamp-1 font-light">
                  {client.legalName}
                </p>
              </div>

              <div className="pt-3 mt-4 border-t border-neutral-800/80 flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-wider text-neutral-400 font-medium">
                  {client.category}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]/60 group-hover:bg-[#F5D76E]" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="text-center pt-2">
        <p className="text-xs text-neutral-500 font-light">
          Dipercaya oleh institusi terkemuka dalam pelaksanaan pekerjaan konstruksi, renovasi, dan pemeliharaan fasilitas gedung.
        </p>
      </div>
    </div>
  );
};
