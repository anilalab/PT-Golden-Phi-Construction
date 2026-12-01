import React, { useState, useMemo } from 'react';
import { useData } from '../context/DataContext';
import { Project, ProjectCategory, ProjectWorkStatus } from '../types/database';
import { ImageLightbox } from '../components/ImageLightbox';
import { ProjectCardImageSlider } from '../components/ProjectCardImageSlider';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  ArrowRight,
  Maximize2,
  X,
  SlidersHorizontal,
} from 'lucide-react';

interface PortfolioPageProps {
  onNavigate: (page: string, params?: { projectId?: string }) => void;
}

export const PortfolioPage: React.FC<PortfolioPageProps> = ({ onNavigate }) => {
  const { projects } = useData();

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedLocation, setSelectedLocation] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedWorkStatus, setSelectedWorkStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Lightbox state
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxImages, setLightboxImages] = useState<string[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxTitle, setLightboxTitle] = useState('');

  // Only published projects for the public
  const publishedProjects = useMemo(() => {
    return projects.filter((p) => p.published_status === 'Published');
  }, [projects]);

  // Extract unique locations & years for filter dropdowns
  const availableLocations = useMemo(() => {
    const locs = publishedProjects.map((p) => p.location.split(',')[0].trim());
    return Array.from(new Set(locs));
  }, [publishedProjects]);

  const availableYears = useMemo(() => {
    const years = publishedProjects.map((p) => p.year);
    return Array.from(new Set(years)).sort((a, b) => b - a);
  }, [publishedProjects]);

  // Filtered & Sorted Projects
  const filteredProjects = useMemo(() => {
    return publishedProjects
      .filter((p) => {
        // Search
        const matchesSearch =
          !searchQuery ||
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.short_desc.toLowerCase().includes(searchQuery.toLowerCase());

        // Category
        const matchesCat =
          selectedCategory === 'all' || p.category === selectedCategory;

        // Location
        const matchesLoc =
          selectedLocation === 'all' || p.location.includes(selectedLocation);

        // Year
        const matchesYear =
          selectedYear === 'all' || p.year.toString() === selectedYear;

        // Work status
        const matchesStatus =
          selectedWorkStatus === 'all' || p.status === selectedWorkStatus;

        return matchesSearch && matchesCat && matchesLoc && matchesYear && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        } else {
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        }
      });
  }, [
    publishedProjects,
    searchQuery,
    selectedCategory,
    selectedLocation,
    selectedYear,
    selectedWorkStatus,
    sortBy,
  ]);

  // Paginated items
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage);
  const paginatedProjects = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProjects.slice(start, start + itemsPerPage);
  }, [filteredProjects, currentPage, itemsPerPage]);

  const handleOpenLightbox = (e: React.MouseEvent, p: Project) => {
    e.stopPropagation();
    const imgs = p.gallery_images && p.gallery_images.length > 0 ? p.gallery_images : [p.cover_image];
    setLightboxImages(imgs);
    setLightboxIndex(0);
    setLightboxTitle(p.title);
    setLightboxOpen(true);
  };

  const clearAllFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSelectedLocation('all');
    setSelectedYear('all');
    setSelectedWorkStatus('all');
    setCurrentPage(1);
  };

  const categoriesList: { id: string; label: string }[] = [
    { id: 'all', label: 'Semua Kategori' },
    { id: 'Pembangunan rumah', label: 'Pembangunan Rumah' },
    { id: 'Renovasi rumah', label: 'Renovasi Rumah' },
    { id: 'Interior', label: 'Interior Specialist' },
    { id: 'Bangunan komersial', label: 'Komersial' },
  ];

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Title Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
            Architectural Portfolio
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
            Portofolio Proyek Hunian & Komersial
          </h1>
          <p className="mt-4 text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            Kumpulan dokumentasi proyek rancang bangun rumah mewah, villa modern, transformasi
            fasad, serta pengerjaan interior kelas premium karya PT Golden Phi Construction.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-[#101010] p-6 rounded-xl border border-[#D4AF37]/20 space-y-5">
          {/* Top Row: Search Input & Category Pills */}
          <div className="flex flex-col lg:flex-row items-center gap-4 justify-between">
            {/* Search Input */}
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
              <input
                type="text"
                placeholder="Cari nama proyek, lokasi, atau kata kunci..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-10 pr-4 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Category Segmented Buttons */}
            <div className="flex items-center gap-1.5 overflow-x-auto w-full lg:w-auto pb-1 lg:pb-0">
              {categoriesList.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setCurrentPage(1);
                    }}
                    className={`px-3.5 py-2 text-xs font-medium rounded-md whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] text-black font-bold shadow-md shadow-[#D4AF37]/20'
                        : 'bg-[#181818] text-neutral-400 hover:text-neutral-200 border border-neutral-800'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Secondary Filter Row: Dropdowns (Location, Year, Work Status, Sort) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-neutral-800/80 text-xs">
            {/* Location Filter */}
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Filter Lokasi:</label>
              <select
                value={selectedLocation}
                onChange={(e) => {
                  setSelectedLocation(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#181818] border border-neutral-800 rounded px-2.5 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="all">Semua Lokasi</option>
                {availableLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>

            {/* Year Filter */}
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Tahun Pengerjaan:</label>
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#181818] border border-neutral-800 rounded px-2.5 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="all">Semua Tahun</option>
                {availableYears.map((yr) => (
                  <option key={yr} value={yr.toString()}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>

            {/* Work Status Filter */}
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Status Konstruksi:</label>
              <select
                value={selectedWorkStatus}
                onChange={(e) => {
                  setSelectedWorkStatus(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#181818] border border-neutral-800 rounded px-2.5 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="all">Semua Status</option>
                <option value="Selesai">Selesai</option>
                <option value="Dalam pengerjaan">Dalam Pengerjaan</option>
                <option value="Perencanaan">Perencanaan</option>
              </select>
            </div>

            {/* Sorting */}
            <div>
              <label className="block text-[11px] text-neutral-400 mb-1">Urutan Proyek:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
                className="w-full bg-[#181818] border border-neutral-800 rounded px-2.5 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
              </select>
            </div>
          </div>

          {/* Active Filter Indicators */}
          {(searchQuery ||
            selectedCategory !== 'all' ||
            selectedLocation !== 'all' ||
            selectedYear !== 'all' ||
            selectedWorkStatus !== 'all') && (
            <div className="flex items-center justify-between pt-2 text-xs text-neutral-400 border-t border-neutral-900">
              <div className="flex items-center gap-2">
                <span>Ditemukan: <strong className="text-[#F5D76E]">{filteredProjects.length}</strong> proyek</span>
              </div>
              <button
                onClick={clearAllFilters}
                className="text-[#D4AF37] hover:underline flex items-center gap-1"
              >
                <X className="w-3 h-3" />
                <span>Reset Semua Filter</span>
              </button>
            </div>
          )}
        </div>

        {/* Gallery Projects Grid */}
        {paginatedProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {paginatedProjects.map((project) => (
              <div
                key={project.id}
                onClick={() => onNavigate('proyek-detail', { projectId: project.id })}
                className="group cursor-pointer rounded-xl bg-[#111111] border border-[#D4AF37]/25 hover:border-[#D4AF37]/70 transition-all duration-300 flex flex-col overflow-hidden shadow-xl hover:-translate-y-1.5"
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
                  onOpenLightbox={(e, idx) => {
                    e.stopPropagation();
                    const imgs =
                      project.gallery_images && project.gallery_images.length > 0
                        ? project.gallery_images
                        : [project.cover_image];
                    setLightboxImages(imgs);
                    setLightboxIndex(idx);
                    setLightboxTitle(project.title);
                    setLightboxOpen(true);
                  }}
                />

                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 text-xs text-neutral-400 mb-2.5">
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

                  {/* Card Footer */}
                  <div className="mt-6 pt-4 border-t border-neutral-800 flex items-center justify-between text-xs font-semibold text-[#D4AF37] group-hover:text-[#F5D76E]">
                    <span>Lihat Rincian & Dokumentasi</span>
                    <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Empty State */
          <div className="text-center py-20 bg-[#121212] rounded-xl border border-neutral-800 max-w-xl mx-auto p-8">
            <SlidersHorizontal className="w-10 h-10 text-neutral-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-neutral-200">Tidak ada proyek yang sesuai</h3>
            <p className="text-xs text-neutral-400 mt-2 mb-6">
              Cobalah ubah kata kunci pencarian atau sesuaikan filter kategori dan lokasi.
            </p>
            <button
              onClick={clearAllFilters}
              className="px-5 py-2.5 rounded text-xs font-semibold bg-[#1C1C1C] border border-[#D4AF37]/40 text-[#F5D76E] hover:bg-[#D4AF37]/20 transition-all"
            >
              Kembalikan Semua Filter
            </button>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 pt-6">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="px-4 py-2 rounded text-xs font-medium bg-[#141414] border border-neutral-800 text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#D4AF37]"
            >
              Sebelumnya
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-9 h-9 rounded text-xs font-semibold transition-all ${
                    currentPage === page
                      ? 'bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] text-black shadow-md'
                      : 'bg-[#141414] border border-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="px-4 py-2 rounded text-xs font-medium bg-[#141414] border border-neutral-800 text-neutral-300 disabled:opacity-30 disabled:cursor-not-allowed hover:border-[#D4AF37]"
            >
              Selanjutnya
            </button>
          </div>
        )}
      </div>

      {/* Lightbox for zooming photos */}
      <ImageLightbox
        isOpen={lightboxOpen}
        images={lightboxImages}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
        title={lightboxTitle}
      />
    </div>
  );
};
