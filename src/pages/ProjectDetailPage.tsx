import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { ImageLightbox } from '../components/ImageLightbox';
import { RealtimeCommentsSection } from '../components/RealtimeCommentsSection';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Layers,
  CheckCircle2,
  Maximize2,
  PhoneCall,
  Clock,
  Home,
  ShieldCheck,
  Building,
  ChevronLeft,
  ChevronRight,
  ImageIcon,
} from 'lucide-react';

interface ProjectDetailPageProps {
  projectId: string;
  onNavigate: (page: string) => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({
  projectId,
  onNavigate,
}) => {
  const { projects, companyProfile } = useData();
  const project = projects.find((p) => p.id === projectId);

  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  if (!project) {
    return (
      <div className="min-h-screen bg-[#080808] text-neutral-100 flex flex-col items-center justify-center p-6 text-center">
        <h2 className="text-2xl font-bold font-serif-luxury text-neutral-200">
          Proyek Tidak Ditemukan
        </h2>
        <p className="text-xs text-neutral-400 mt-2 mb-6">
          Proyek yang Anda cari mungkin telah diarsipkan atau belum dipublikasikan.
        </p>
        <button
          onClick={() => onNavigate('portofolio')}
          className="px-6 py-2.5 rounded text-xs font-semibold bg-[#171717] border border-[#D4AF37]/50 text-[#F5D76E]"
        >
          Kembali ke Portofolio
        </button>
      </div>
    );
  }

  // Unified list of all photos for this project, exactly matching admin gallery order
  const galleryList = (
    project.gallery_images && project.gallery_images.length > 0
      ? project.gallery_images
      : (project.cover_image ? [project.cover_image] : [])
  ).filter(Boolean);

  const safeActiveIndex = galleryList.length > 0 ? Math.min(activeSlideIndex, galleryList.length - 1) : 0;

  const hasMultiplePhotos = galleryList.length > 1;

  const handlePrevSlide = () => {
    setActiveSlideIndex((prev) => (prev - 1 + galleryList.length) % galleryList.length);
  };

  const handleNextSlide = () => {
    setActiveSlideIndex((prev) => (prev + 1) % galleryList.length);
  };

  const handleOpenPhoto = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const hasBeforeAfter = Boolean(project.before_image || project.progress_image || project.after_image);

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Navigation Back Button */}
        <div>
          <button
            onClick={() => onNavigate('portofolio')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-400 hover:text-[#F5D76E] transition-colors py-1"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Galeri Portofolio</span>
          </button>
        </div>

        {/* Hero Interactive Photo Slider Frame */}
        <div className="space-y-3">
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[#D4AF37]/50 shadow-2xl bg-neutral-900 group select-none">
            <img
              src={galleryList[safeActiveIndex] || project.cover_image}
              alt={`${project.title} - Foto ${safeActiveIndex + 1}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-all duration-300"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/30 pointer-events-none" />

            {/* Top Badges */}
            <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
              <span className="text-xs font-bold tracking-wider uppercase px-3 py-1 bg-black/85 border border-[#D4AF37]/60 text-[#F5D76E] rounded shadow-md">
                {project.category}
              </span>
              <span className="text-xs font-medium px-3 py-1 bg-black/85 border border-neutral-700 text-neutral-200 rounded shadow-md">
                {project.status}
              </span>
            </div>

            {/* Slide Navigation Arrows */}
            {hasMultiplePhotos && (
              <>
                <button
                  type="button"
                  onClick={handlePrevSlide}
                  className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-black/80 border border-[#D4AF37]/50 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-all shadow-xl hover:scale-110"
                  title="Foto sebelumnya (proyek ini)"
                  aria-label="Foto sebelumnya"
                >
                  <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>

                <button
                  type="button"
                  onClick={handleNextSlide}
                  className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 p-2.5 sm:p-3 rounded-full bg-black/80 border border-[#D4AF37]/50 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-all shadow-xl hover:scale-110"
                  title="Foto berikutnya (proyek ini)"
                  aria-label="Foto berikutnya"
                >
                  <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
                </button>
              </>
            )}

            {/* Top Right: Fullscreen Lightbox & Photo Counter */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              <span className="px-3 py-1 rounded bg-black/80 border border-[#D4AF37]/50 text-xs font-mono font-bold text-[#F5D76E] shadow">
                Foto {safeActiveIndex + 1} dari {galleryList.length}
              </span>
              <button
                type="button"
                onClick={() => handleOpenPhoto(safeActiveIndex)}
                className="p-2.5 rounded-full bg-black/80 border border-[#D4AF37]/50 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-all shadow-lg"
                title="Perbesar Layar Penuh"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>

            {/* Title & Metadata Overlay in bottom */}
            <div className="absolute bottom-6 left-6 right-6 sm:right-24 z-10">
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-bold font-serif-luxury text-neutral-100 leading-tight">
                {project.title}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-neutral-300">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#D4AF37]" />
                  <span>{project.location}</span>
                </span>
                <span>·</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#D4AF37]" />
                  <span>Tahun {project.year}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Slide Thumbnail Strip below Hero */}
          {hasMultiplePhotos && (
            <div className="flex items-center gap-2.5 overflow-x-auto py-2 px-1">
              {galleryList.map((thumb, idx) => {
                const isActive = idx === safeActiveIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`relative shrink-0 w-20 sm:w-24 aspect-[4/3] rounded-lg overflow-hidden border transition-all ${
                      isActive
                        ? 'border-[#F5D76E] ring-2 ring-[#D4AF37] scale-105 shadow-md shadow-[#D4AF37]/30'
                        : 'border-neutral-800 opacity-60 hover:opacity-100 hover:border-neutral-600'
                    }`}
                    title={`Lihat Slide Foto ${idx + 1}`}
                  >
                    <img
                      src={thumb}
                      alt={`Thumbnail ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0.5 right-1 text-[9px] font-mono font-bold text-neutral-200 bg-black/70 px-1 rounded">
                      #{idx + 1}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Specifications & Key Project Facts Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="border-r border-neutral-800 last:border-none pr-4">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider mb-1">
              Kategori Pekerjaan
            </div>
            <div className="text-sm font-bold text-[#F5D76E]">{project.category}</div>
          </div>
          <div className="border-r border-neutral-800 last:border-none pr-4">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider mb-1">
              Status Lapangan
            </div>
            <div className="text-sm font-bold text-neutral-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{project.status}</span>
            </div>
          </div>
          <div className="border-r border-neutral-800 last:border-none pr-4">
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider mb-1">
              Luas Area / Dimensi
            </div>
            <div className="text-sm font-bold text-neutral-200">
              {project.building_area ? `LB: ${project.building_area}` : 'Sesuai Kontrak'}
              {project.land_area ? ` (LT: ${project.land_area})` : ''}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-neutral-400 uppercase tracking-wider mb-1">
              Tipe Klien / Lokasi
            </div>
            <div className="text-sm font-bold text-neutral-200">{project.location}</div>
          </div>
        </div>

        {/* Architectural Overview & Full Description */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
              Deskripsi & Konsep Arsitektural
            </h2>
            <div className="text-xs sm:text-sm text-neutral-300 leading-relaxed space-y-4 font-light">
              <p className="text-base font-normal text-neutral-200 border-l-2 border-[#D4AF37] pl-4 italic">
                "{project.short_desc}"
              </p>
              <p>{project.full_desc}</p>
            </div>

            {/* Quality Standard Highlights */}
            <div className="pt-4 border-t border-neutral-900 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-neutral-300">
              <div className="p-3.5 rounded bg-[#131313] border border-neutral-800 flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>Pengawasan harian & jaminan mutu struktural SNI bersertifikat.</span>
              </div>
              <div className="p-3.5 rounded bg-[#131313] border border-neutral-800 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>Penerapan rasio emas untuk keindahan fasad & pencahayaan optimal.</span>
              </div>
            </div>
          </div>

          {/* Sticky Side Card: Inquire / Contact for this Project */}
          <div className="p-6 rounded-xl bg-[#121212] border border-[#D4AF37]/30 h-fit space-y-6 shadow-xl">
            <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
              Tertarik dengan Model Hunian Serupa?
            </h3>
            <p className="text-xs text-neutral-400 leading-relaxed">
              Tim arsitek dan kontraktor PT Golden Phi Construction siap memberikan estimasi RAB,
              tahapan desain, dan konsultasi survei lokasi untuk Anda.
            </p>

            <a
              href={`https://wa.me/${companyProfile.whatsapp}?text=Halo%20PT%20Golden%20Phi%20Construction,%20saya%20tertarik%20konsultasi%20mengenai%20proyek%20"${encodeURIComponent(
                project.title
              )}".`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded text-xs font-bold tracking-wider uppercase text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all shadow-md"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Konsultasi Proyek Ini</span>
            </a>

            <div className="text-[11px] text-neutral-400 space-y-2 border-t border-neutral-800 pt-4">
              <div>Email: {companyProfile.email}</div>
              <div>Hotline: {companyProfile.phone}</div>
              <div>Kantor: Bekasi Utara, Kota Bekasi</div>
            </div>
          </div>
        </div>

        {/* Dokumentasi Sebelum & Sesudah (Before / Progress / After) */}
        {hasBeforeAfter && (
          <div className="space-y-6 pt-6 border-t border-neutral-900">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-1">
                Tahapan Transformasi Fisik
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
                Dokumentasi Sebelum & Sesudah Pengerjaan
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {project.before_image && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
                    01. Sebelum Renovasi / Pra-Konstruksi
                  </div>
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900">
                    <img
                      src={project.before_image}
                      alt="Sebelum Pengerjaan"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {project.progress_image && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#D4AF37] uppercase tracking-wider">
                    02. Tahap Pengerjaan Struktur
                  </div>
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#D4AF37]/40 bg-neutral-900">
                    <img
                      src={project.progress_image}
                      alt="Progres Konstruksi"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              {project.after_image && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[#F5D76E] uppercase tracking-wider">
                    03. Hasil Selesai (Serah Terima Kunci)
                  </div>
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-[#D4AF37] bg-neutral-900 shadow-lg">
                    <img
                      src={project.after_image}
                      alt="Hasil Akhir Konstruksi"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Galeri Dokumentasi Foto */}
        <div className="space-y-6 pt-6 border-t border-neutral-900">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-1">
                Galeri Visual
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
                Dokumentasi Detail Bangunan
              </h2>
            </div>
            <span className="text-xs text-neutral-400">{galleryList.length} Foto Tersedia</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {galleryList.map((img, idx) => (
              <div
                key={idx}
                onClick={() => handleOpenPhoto(idx)}
                className="group cursor-pointer relative aspect-[4/3] rounded-lg overflow-hidden border border-neutral-800 hover:border-[#D4AF37] transition-all bg-neutral-900 shadow-md"
              >
                <img
                  src={img}
                  alt={`${project.title} - Foto ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <div className="p-3 rounded-full bg-black/80 border border-[#D4AF37] text-[#F5D76E]">
                    <Maximize2 className="w-5 h-5" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA & Return */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-neutral-900">
          <button
            onClick={() => onNavigate('portofolio')}
            className="text-xs font-semibold text-neutral-400 hover:text-white transition-colors"
          >
            ← Kembali ke Semua Proyek
          </button>
          <a
            href={`https://wa.me/${companyProfile.whatsapp}?text=Halo%20PT%20Golden%20Phi%20Construction,%20saya%20ingin%20konsultasi%20rancang%20bangun.`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-2.5 rounded text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110"
          >
            Hubungi Tim GPC Sekarang
          </a>
        </div>

        {/* Real-time Project Comments & Discussion at the very bottom */}
        <div className="pt-6 border-t border-neutral-900">
          <RealtimeCommentsSection
            targetId={project.id}
            targetTitle={project.title}
          />
        </div>
      </div>

      {/* Lightbox for zooming photos */}
      <ImageLightbox
        isOpen={lightboxOpen}
        images={galleryList}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
        title={project.title}
      />
    </div>
  );
};
