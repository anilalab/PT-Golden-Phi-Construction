import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Project } from '../../types/database';
import { OwnerPhotoManagerModal } from '../../components/OwnerPhotoManagerModal';
import {
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  ArrowUpDown,
  ExternalLink,
  Camera,
  MapPin,
  Calendar,
  Layers,
  Image as ImageIcon,
} from 'lucide-react';

interface AdminProjectsProps {
  onOpenForm: (projectId?: string) => void;
  onViewProjectPublic: (projectId: string) => void;
}

export const AdminProjects: React.FC<AdminProjectsProps> = ({
  onOpenForm,
  onViewProjectPublic,
}) => {
  const { projects, deleteProject, updateProject } = useData();

  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPublish, setFilterPublish] = useState('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [isPhotoStudioOpen, setIsPhotoStudioOpen] = useState(false);
  const [selectedPhotoProjectId, setSelectedPhotoProjectId] = useState<string | undefined>(undefined);

  const handleOpenPhotoStudio = (projectId?: string) => {
    setSelectedPhotoProjectId(projectId);
    setIsPhotoStudioOpen(true);
  };

  // Filter projects
  const filtered = projects.filter((p) => {
    const matchSearch =
      !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.location.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === 'all' || p.category === filterCategory;
    const matchStatus = filterStatus === 'all' || p.status === filterStatus;
    const matchPub = filterPublish === 'all' || p.published_status === filterPublish;
    return matchSearch && matchCat && matchStatus && matchPub;
  });

  const handleTogglePublish = (p: Project) => {
    const nextStatus = p.published_status === 'Published' ? 'Draft' : 'Published';
    updateProject(p.id, { published_status: nextStatus });
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      deleteProject(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
            Kelola Proyek & Galeri Foto
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Tambah, edit foto slide, sesuaikan deskripsi, dan pantau status pengerjaan secara real-time.
          </p>
        </div>

        {/* Action Buttons: fully responsive on mobile & laptop */}
        <div className="grid grid-cols-1 sm:flex items-center gap-2.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => handleOpenPhotoStudio()}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-semibold text-neutral-200 bg-[#1A1A1A] hover:bg-[#252525] border border-neutral-700 hover:border-[#D4AF37] transition-all flex items-center justify-center gap-2"
          >
            <Camera className="w-4 h-4 text-[#F5D76E]" />
            <span>Studio Foto Bangunan</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenForm()}
            className="w-full sm:w-auto px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Proyek Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar - Responsive Grid on Mobile */}
      <div className="bg-[#111111] p-4 rounded-xl border border-neutral-800 space-y-3">
        <div className="relative w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
          <input
            type="text"
            placeholder="Cari judul proyek atau lokasi bangunan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
          />
        </div>

        {/* 3 Dropdown filters in responsive grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="block text-[10px] text-neutral-400 font-medium mb-1 sm:hidden">Kategori Proyek</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-800 rounded-lg px-3 py-2 text-neutral-300 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">Semua Kategori</option>
              <option value="Bangunan komersial">Bangunan Komersial</option>
              <option value="Pembangunan rumah">Pembangunan Rumah</option>
              <option value="Renovasi rumah">Renovasi Rumah</option>
              <option value="Interior">Interior Specialist</option>
              <option value="Proyek lainnya">Proyek Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-neutral-400 font-medium mb-1 sm:hidden">Status Konstruksi</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-800 rounded-lg px-3 py-2 text-neutral-300 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">Semua Status Fisik</option>
              <option value="Selesai">Selesai</option>
              <option value="Dalam pengerjaan">Dalam Pengerjaan</option>
              <option value="Perencanaan">Perencanaan</option>
            </select>
          </div>

          <div>
            <label className="block text-[10px] text-neutral-400 font-medium mb-1 sm:hidden">Status Publikasi</label>
            <select
              value={filterPublish}
              onChange={(e) => setFilterPublish(e.target.value)}
              className="w-full bg-[#181818] border border-neutral-800 rounded-lg px-3 py-2 text-neutral-300 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="all">Semua Publikasi</option>
              <option value="Published">Published (Tampil di Web)</option>
              <option value="Draft">Draft (Arsip Internal)</option>
            </select>
          </div>
        </div>
      </div>

      {/* MOBILE / HP VIEW: Responsive Project Cards (Shown on mobile screens < md) */}
      <div className="block md:hidden space-y-3">
        {filtered.length > 0 ? (
          filtered.map((p) => {
            const slideCount = p.gallery_images?.length || 1;
            return (
              <div
                key={p.id}
                className="bg-[#101010] border border-neutral-800 rounded-xl p-4 space-y-3.5 shadow-lg"
              >
                {/* Top: Image Thumbnail + Title + Status */}
                <div className="flex items-start gap-3">
                  <div className="relative w-20 h-16 shrink-0 rounded-lg overflow-hidden border border-neutral-700 bg-neutral-900">
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 right-0 bg-black/80 px-1 py-0.5 text-[9px] font-mono text-[#F5D76E] rounded-tl">
                      {slideCount} slide
                    </div>
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-neutral-100 leading-snug line-clamp-2">
                      {p.title}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-[#F5D76E] font-medium">{p.category}</span>
                      <span className="text-neutral-600">·</span>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                          p.status === 'Selesai'
                            ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800'
                            : p.status === 'Dalam pengerjaan'
                            ? 'bg-amber-950/70 text-[#F5D76E] border border-amber-800'
                            : 'bg-neutral-800 text-neutral-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Location & Year */}
                <div className="flex items-center justify-between text-[11px] text-neutral-400 border-t border-neutral-800/80 pt-2.5">
                  <span className="flex items-center gap-1 truncate max-w-[65%]">
                    <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" />
                    <span className="truncate">{p.location}</span>
                  </span>
                  <span className="flex items-center gap-1 shrink-0 font-mono text-neutral-300">
                    <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>{p.year}</span>
                  </span>
                </div>

                {/* Publikasi Toggle & Slide Indicator */}
                <div className="flex items-center justify-between bg-[#151515] p-2.5 rounded-lg border border-neutral-800 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-neutral-400">Status Web:</span>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish(p)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer transition-all ${
                        p.published_status === 'Published'
                          ? 'bg-emerald-950/90 text-emerald-300 border border-emerald-700/60 hover:bg-emerald-900'
                          : 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:bg-neutral-700'
                      }`}
                      title="Klik untuk ubah Draft/Published"
                    >
                      {p.published_status === 'Published' ? '✓ Published (Tayang)' : '○ Draft (Arsip)'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOpenPhotoStudio(p.id)}
                    className="flex items-center gap-1 text-[11px] text-[#F5D76E] hover:underline"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>{slideCount} Foto Galeri</span>
                  </button>
                </div>

                {/* Touch-Friendly Mobile Action Button Bar */}
                <div className="grid grid-cols-4 gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenPhotoStudio(p.id)}
                    className="py-2 px-1 rounded-lg bg-[#181818] border border-neutral-700 hover:border-[#D4AF37] text-neutral-200 hover:text-[#F5D76E] flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors"
                    title="Kelola & Tambah Foto Slide"
                  >
                    <Camera className="w-4 h-4 text-[#F5D76E]" />
                    <span>Foto</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onViewProjectPublic(p.id)}
                    className="py-2 px-1 rounded-lg bg-[#181818] border border-neutral-700 hover:border-[#D4AF37] text-neutral-200 hover:text-[#F5D76E] flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors"
                    title="Lihat Halaman Publik"
                  >
                    <Eye className="w-4 h-4 text-sky-400" />
                    <span>Lihat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenForm(p.id)}
                    className="py-2 px-1 rounded-lg bg-[#181818] border border-neutral-700 hover:border-[#D4AF37] text-neutral-200 hover:text-[#F5D76E] flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors"
                    title="Edit Data Proyek"
                  >
                    <Edit2 className="w-4 h-4 text-amber-400" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(p.id)}
                    className="py-2 px-1 rounded-lg bg-[#181818] border border-neutral-700 hover:border-red-500/60 text-neutral-200 hover:text-red-400 flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors"
                    title="Hapus Proyek"
                  >
                    <Trash2 className="w-4 h-4 text-red-400" />
                    <span>Hapus</span>
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-[#101010] border border-neutral-800 rounded-xl p-8 text-center text-neutral-500 text-xs">
            Tidak ada proyek yang sesuai dengan filter pencarian.
          </div>
        )}
      </div>

      {/* DESKTOP / LAPTOP VIEW: Full Data Table (Shown on md screens and up) */}
      <div className="hidden md:block bg-[#101010] border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#161616] text-neutral-400 border-b border-neutral-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-4 py-3.5">Foto Sampul</th>
                <th className="px-4 py-3.5">Nama Proyek</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Lokasi & Tahun</th>
                <th className="px-4 py-3.5">Status Fisik</th>
                <th className="px-4 py-3.5">Publikasi</th>
                <th className="px-4 py-3.5">Galeri</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              {filtered.length > 0 ? (
                filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-[#151515] transition-colors">
                    <td className="px-4 py-3.5">
                      <img
                        src={p.cover_image}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-14 h-10 object-cover rounded border border-neutral-800"
                      />
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-neutral-100 max-w-xs truncate">
                      {p.title}
                    </td>
                    <td className="px-4 py-3.5 text-neutral-400">{p.category}</td>
                    <td className="px-4 py-3.5 text-neutral-400">
                      <div>{p.location}</div>
                      <div className="text-[10px] text-neutral-400">Tahun {p.year}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-semibold ${
                          p.status === 'Selesai'
                            ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-800'
                            : p.status === 'Dalam pengerjaan'
                            ? 'bg-amber-950/70 text-[#F5D76E] border border-amber-800'
                            : 'bg-neutral-800 text-neutral-300'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(p)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer transition-colors ${
                          p.published_status === 'Published'
                            ? 'bg-emerald-950/80 text-emerald-300 hover:bg-emerald-900'
                            : 'bg-neutral-800 text-neutral-400 hover:bg-neutral-700'
                        }`}
                        title="Klik untuk ubah Draft/Published"
                      >
                        {p.published_status}
                      </button>
                    </td>
                    <td className="px-4 py-3.5 text-neutral-400 font-mono text-[11px]">
                      {p.gallery_images?.length || 0} foto
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenPhotoStudio(p.id)}
                          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#D4AF37]"
                          title="Kelola & Unggah Foto Bangunan"
                        >
                          <Camera className="w-4 h-4 text-[#F5D76E]" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewProjectPublic(p.id)}
                          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#F5D76E]"
                          title="Lihat Halaman Publik"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenForm(p.id)}
                          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#F5D76E]"
                          title="Edit Proyek"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(p.id)}
                          className="p-1.5 rounded hover:bg-red-950/60 text-neutral-400 hover:text-red-400"
                          title="Hapus Proyek"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-neutral-500">
                    Tidak ada proyek yang sesuai dengan kriteria filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h4 className="text-base font-bold text-neutral-100">Konfirmasi Hapus</h4>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus proyek ini secara permanen dari database?
              Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded text-xs bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
              >
                Ya, Hapus Proyek
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Owner Photo Studio Modal */}
      <OwnerPhotoManagerModal
        isOpen={isPhotoStudioOpen}
        onClose={() => setIsPhotoStudioOpen(false)}
        defaultProjectId={selectedPhotoProjectId}
      />
    </div>
  );
};
