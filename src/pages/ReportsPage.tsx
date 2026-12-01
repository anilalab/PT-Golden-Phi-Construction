import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Report } from '../types/database';
import { ImageLightbox } from '../components/ImageLightbox';
import { RealtimeCommentsSection } from '../components/RealtimeCommentsSection';
import {
  FileText,
  Calendar,
  Download,
  Eye,
  ShieldCheck,
  CheckCircle2,
  Lock,
  ArrowRight,
  Filter,
  BarChart2,
} from 'lucide-react';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

interface ReportsPageProps {
  onNavigate: (page: string) => void;
}

export const ReportsPage: React.FC<ReportsPageProps> = ({ onNavigate }) => {
  const { reports } = useData();

  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filterMonth, setFilterMonth] = useState<string>('all');
  const [filterYear, setFilterYear] = useState<string>('all');

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  // Only published reports for public
  const publishedReports = useMemo(() => {
    return reports.filter((r) => r.published_status === 'Published');
  }, [reports]);

  // Available years
  const availableYears = useMemo(() => {
    const yrs = publishedReports.map((r) => r.year || 2026);
    return Array.from(new Set(yrs)).sort((a, b) => b - a);
  }, [publishedReports]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return publishedReports.filter((r) => {
      const matchMonth = filterMonth === 'all' || r.month?.toString() === filterMonth;
      const matchYear = filterYear === 'all' || r.year?.toString() === filterYear;
      return matchMonth && matchYear;
    });
  }, [publishedReports, filterMonth, filterYear]);

  const handleOpenPhotos = (r: Report) => {
    if (r.images && r.images.length > 0) {
      setLightboxImages(r.images);
      setLightboxIndex(0);
      setLightboxOpen(true);
    }
  };

  const handleDownload = (r: Report) => {
    const content = `=======================================================\nPT GOLDEN PHI CONSTRUCTION (GPC)\nLaporan Resmi Proyek: ${r.title}\nPeriode: ${r.period} (Bulan ${r.month_name || '-'} ${r.year || ''})\nProyek: ${r.project_name || '-'}\nProgres Fisik: ${r.progress_percentage || 0}%\nTanggal Publikasi: ${r.published_date}\n\nUraian Evaluasi:\n${r.description}\n\nDokumen Terverifikasi Manajemen GPC\n=======================================================`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${r.doc_name || 'Laporan-GPC.txt'}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
            Quality Assurance & Monthly Progress
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
            Laporan Bulanan & Mutu Konstruksi
          </h1>
          <p className="mt-4 text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto leading-relaxed font-light">
            Transparansi pengawasan berkala setiap bulan: evaluasi progres fisik lapangan, uji mutu beton
            K-350, audit K3, serta serah terima kunci (BAST) resmi PT Golden Phi Construction.
          </p>
        </div>

        {/* Security & Access Notice */}
        <div className="p-4 rounded-xl bg-[#0E140F] border border-emerald-500/30 flex items-center gap-3 text-xs text-emerald-200">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
          <span>
            Seluruh laporan di bawah telah diverifikasi oleh tim insinyur struktur dan manajemen GPC.
            Dokumen internal rahasia dilindungi dalam private storage.
          </span>
        </div>

        {/* Monthly Filter Bar */}
        <div className="bg-[#111111] p-4 rounded-xl border border-neutral-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-neutral-300 font-semibold">Arsip Laporan Bulanan:</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="bg-[#181818] border border-neutral-800 rounded px-3 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">Semua Bulan</option>
              {MONTH_NAMES.map((mName, idx) => (
                <option key={idx + 1} value={(idx + 1).toString()}>
                  Bulan {mName}
                </option>
              ))}
            </select>

            <select
              value={filterYear}
              onChange={(e) => setFilterYear(e.target.value)}
              className="bg-[#181818] border border-neutral-800 rounded px-3 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">Semua Tahun</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr.toString()}>
                  Tahun {yr}
                </option>
              ))}
            </select>

            {(filterMonth !== 'all' || filterYear !== 'all') && (
              <button
                onClick={() => {
                  setFilterMonth('all');
                  setFilterYear('all');
                }}
                className="text-[#D4AF37] hover:underline ml-2"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="rounded-xl bg-[#121212] border border-[#D4AF37]/20 hover:border-[#D4AF37]/60 transition-all p-6 flex flex-col justify-between shadow-lg"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded bg-[#1C1C1C] text-[#F5D76E] border border-[#D4AF37]/40">
                    {report.month_name ? `Bulan ${report.month_name} ${report.year || ''}` : report.period}
                  </span>
                  <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#D4AF37]" />
                    <span>{report.published_date}</span>
                  </span>
                </div>

                <h3 className="text-base font-bold text-neutral-100 font-serif-luxury leading-snug">
                  {report.title}
                </h3>

                {report.project_name && (
                  <div className="text-[11px] text-[#D4AF37] font-medium">
                    Proyek: {report.project_name}
                  </div>
                )}

                {/* Monthly Progress Bar if available */}
                {report.progress_percentage !== undefined && (
                  <div className="p-2.5 rounded bg-[#161616] border border-neutral-800 space-y-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="text-neutral-400">Realisasi Fisik:</span>
                      <span className="font-mono font-bold text-emerald-400">
                        {report.progress_percentage}%
                      </span>
                    </div>
                    <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-[#D4AF37] to-emerald-400 h-full rounded-full"
                        style={{ width: `${Math.min(100, report.progress_percentage)}%` }}
                      />
                    </div>
                  </div>
                )}

                <p className="text-xs text-neutral-400 leading-relaxed line-clamp-3">
                  {report.description}
                </p>

                {/* Photo thumbnails preview if available */}
                {report.images && report.images.length > 0 && (
                  <div className="pt-2">
                    <div className="text-[11px] text-neutral-400 mb-2 flex items-center justify-between">
                      <span>Dokumentasi Lapangan:</span>
                      <button
                        onClick={() => handleOpenPhotos(report)}
                        className="text-[#D4AF37] hover:underline"
                      >
                        Lihat {report.images.length} Foto
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      {report.images.slice(0, 3).map((img, i) => (
                        <div
                          key={i}
                          onClick={() => handleOpenPhotos(report)}
                          className="w-16 h-12 rounded overflow-hidden border border-neutral-800 cursor-pointer hover:border-[#D4AF37]"
                        >
                          <img
                            src={img}
                            alt="Dokumentasi"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-neutral-800/80 flex items-center gap-2">
                <button
                  onClick={() => setSelectedReport(report)}
                  className="flex-1 py-2 rounded text-xs font-semibold bg-[#1C1C1C] border border-neutral-700 hover:border-[#D4AF37] text-neutral-200 transition-colors flex items-center justify-center gap-1.5"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Detail</span>
                </button>
                <button
                  onClick={() => handleDownload(report)}
                  className="px-3.5 py-2 rounded text-xs font-semibold bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] text-black hover:brightness-110 transition-all flex items-center gap-1.5 shadow"
                  title="Unduh Salinan Laporan Bulanan"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Real-time Transparency & Audit Discussion */}
        <RealtimeCommentsSection
          targetId="laporan-mutu-publik"
          targetTitle="Laporan Mutu & Transparansi Proyek GPC"
        />

        {/* Selected Report Modal */}
        {selectedReport && (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#121212] border border-[#D4AF37]/50 rounded-xl max-w-lg w-full p-6 space-y-5 shadow-2xl">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono text-[#F5D76E]">
                    {selectedReport.period}
                  </span>
                  <h3 className="text-lg font-bold text-neutral-100 font-serif-luxury mt-1">
                    {selectedReport.title}
                  </h3>
                  {selectedReport.project_name && (
                    <div className="text-xs text-[#D4AF37] mt-0.5">
                      Proyek: {selectedReport.project_name}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-neutral-400 hover:text-white text-xs p-1"
                >
                  ✕
                </button>
              </div>

              {selectedReport.progress_percentage !== undefined && (
                <div className="p-3 rounded bg-[#181818] border border-neutral-800 flex items-center justify-between text-xs">
                  <span className="text-neutral-300">Realisasi Fisik Proyek:</span>
                  <span className="text-emerald-400 font-bold font-mono text-sm">
                    {selectedReport.progress_percentage}%
                  </span>
                </div>
              )}

              <div className="text-xs text-neutral-300 leading-relaxed">
                {selectedReport.description}
              </div>

              <div className="p-3.5 rounded bg-[#181818] border border-neutral-800 text-xs text-neutral-400 flex items-center justify-between">
                <div>
                  <span className="text-neutral-200 font-medium block">File Terlampir:</span>
                  <span className="font-mono text-[#D4AF37]">{selectedReport.doc_name}</span>
                </div>
                <button
                  onClick={() => handleDownload(selectedReport)}
                  className="px-3 py-1.5 rounded text-xs font-bold bg-[#D4AF37] text-black hover:brightness-110 flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh</span>
                </button>
              </div>

              {selectedReport.images && selectedReport.images.length > 0 && (
                <div>
                  <div className="text-xs font-semibold text-neutral-300 mb-2">
                    Foto Dokumentasi Lapangan:
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {selectedReport.images.map((img, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          setSelectedReport(null);
                          handleOpenPhotos(selectedReport);
                        }}
                        className="aspect-[4/3] rounded overflow-hidden border border-neutral-800 cursor-pointer hover:border-[#D4AF37]"
                      >
                        <img
                          src={img}
                          alt="Dokumentasi"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 rounded text-xs font-semibold bg-[#1C1C1C] text-neutral-300 hover:text-white"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lightbox for viewing photos */}
        <ImageLightbox
          isOpen={lightboxOpen}
          images={lightboxImages}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onIndexChange={setLightboxIndex}
          title="Dokumentasi Laporan Mutu Bulanan GPC"
        />
      </div>
    </div>
  );
};
