import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { OwnerPhotoManagerModal } from '../../components/OwnerPhotoManagerModal';
import { RealtimeCommentsSection } from '../../components/RealtimeCommentsSection';
import {
  FolderKanban,
  CheckCircle2,
  Clock,
  FileText,
  Wrench,
  Building,
  Plus,
  ArrowUpRight,
  TrendingUp,
  Calendar,
  Layers,
  Users,
  Image as ImageIcon,
  Camera,
  Sparkles,
} from 'lucide-react';

interface AdminOverviewProps {
  onNavigateTab: (tab: string) => void;
  onOpenProjectForm: (projectId?: string) => void;
}

export const AdminOverview: React.FC<AdminOverviewProps> = ({
  onNavigateTab,
  onOpenProjectForm,
}) => {
  const { projects, reports, services, companyProfile, adminUsers, mediaImages } = useData();

  const [isPhotoStudioOpen, setIsPhotoStudioOpen] = useState(false);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | undefined>(undefined);

  const totalProjects = projects.length;
  const completedProjects = projects.filter((p) => p.status === 'Selesai').length;
  const inProgressProjects = projects.filter((p) => p.status === 'Dalam pengerjaan').length;
  const draftProjects = projects.filter((p) => p.published_status === 'Draft').length;
  const publishedProjects = projects.filter((p) => p.published_status === 'Published').length;

  const handleOpenPhotoStudio = (projectId?: string) => {
    setSelectedBuildingId(projectId);
    setIsPhotoStudioOpen(true);
  };

  return (
    <div className="space-y-8">
      {/* Top Welcome Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-900">
        <div>
          <div className="text-xs font-mono text-[#D4AF37] uppercase tracking-wider mb-1">
            Portal Administrasi Pusat
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif-luxury text-neutral-100">
            Ringkasan Operasional & Konten
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            {companyProfile.name} — Terhubung dengan database real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => handleOpenPhotoStudio()}
            className="px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-[#F5D76E] bg-[#1A1A1A] hover:bg-[#252525] border border-[#D4AF37]/60 transition-all flex items-center gap-2 shadow-sm"
          >
            <Camera className="w-4 h-4 text-[#F5D76E]" />
            <span>Unggah Foto Bangunan</span>
          </button>

          <button
            onClick={() => onOpenProjectForm()}
            className="px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Proyek Baru</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Proyek */}
        <div className="p-5 rounded-xl bg-[#111111] border border-[#D4AF37]/30">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase tracking-wider">Total Proyek</span>
            <FolderKanban className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="text-3xl font-extrabold font-serif-luxury text-neutral-100 tabular-nums">
            {totalProjects}
          </div>
          <div className="mt-2 text-[11px] text-neutral-400">
            <strong className="text-emerald-400 font-normal">{publishedProjects} Terbit</strong> · {draftProjects} Draft
          </div>
        </div>

        {/* Proyek Selesai */}
        <div className="p-5 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase tracking-wider">Proyek Selesai</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold font-serif-luxury text-emerald-400 tabular-nums">
            {completedProjects}
          </div>
          <div className="mt-2 text-[11px] text-neutral-400">Handover kunci selesai</div>
        </div>

        {/* Dalam Pengerjaan */}
        <div className="p-5 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase tracking-wider">Dalam Pengerjaan</span>
            <Clock className="w-4 h-4 text-[#F5D76E]" />
          </div>
          <div className="text-3xl font-extrabold font-serif-luxury text-[#F5D76E] tabular-nums">
            {inProgressProjects}
          </div>
          <div className="mt-2 text-[11px] text-neutral-400">Sedang aktif di lapangan</div>
        </div>

        {/* Total Laporan & Layanan */}
        <div className="p-5 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase tracking-wider">Laporan & Media</span>
            <FileText className="w-4 h-4 text-[#D4AF37]" />
          </div>
          <div className="text-3xl font-extrabold font-serif-luxury text-neutral-100 tabular-nums">
            {reports.length}
          </div>
          <div className="mt-2 text-[11px] text-neutral-400">
            {mediaImages.length} Foto Galeri · {reports.length} Laporan Bulanan
          </div>
        </div>

        {/* Administrator Terdaftar */}
        <div className="p-5 rounded-xl bg-[#111111] border border-[#D4AF37]/40">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs uppercase tracking-wider">Akun Admin</span>
            <Users className="w-4 h-4 text-[#F5D76E]" />
          </div>
          <div className="text-3xl font-extrabold font-serif-luxury text-[#F5D76E] tabular-nums">
            {adminUsers.length}
          </div>
          <div className="mt-2 text-[11px] text-neutral-400">
            <strong className="text-emerald-400 font-normal">
              {adminUsers.filter((u) => (u.status || 'active') === 'active').length} Aktif
            </strong>{' '}
            · Wewenang staf GPC
          </div>
        </div>
      </div>

      {/* Premier Section: Studio & Pusat Foto Bangunan Pemilik */}
      <div className="bg-gradient-to-br from-[#161616] via-[#121212] to-[#0D0D0D] p-6 rounded-2xl border border-[#D4AF37]/40 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-neutral-800">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[10px] font-bold uppercase tracking-wider text-[#F5D76E]">
              <Sparkles className="w-3 h-3 text-[#D4AF37]" />
              <span>Fitur Khusus Pemilik</span>
            </div>
            <h3 className="text-lg font-bold font-serif-luxury text-neutral-100 flex items-center gap-2">
              <span>Pusat Unggah & Kelola Foto Bangunan</span>
            </h3>
            <p className="text-xs text-neutral-400">
              Unggah foto-foto bangunan terbaru, atur foto sampul utama portofolio, atau hapus foto dengan satu klik mudah.
            </p>
          </div>

          <button
            onClick={() => handleOpenPhotoStudio()}
            className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shrink-0"
          >
            <Camera className="w-4 h-4" />
            <span>Buka Studio Foto Bangunan</span>
          </button>
        </div>

        {/* Quick building photo selector strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
          {projects.slice(0, 4).map((p) => {
            const photoCount = Array.from(new Set([p.cover_image, ...(p.gallery_images || [])])).filter(Boolean).length;
            return (
              <div
                key={p.id}
                className="bg-[#181818] border border-neutral-800 hover:border-[#D4AF37]/50 rounded-xl p-3 flex flex-col justify-between transition-all group"
              >
                <div className="space-y-2">
                  <div className="relative aspect-[16/10] rounded-lg overflow-hidden bg-black border border-neutral-800">
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded bg-black/80 backdrop-blur-sm text-[10px] text-[#F5D76E] font-bold border border-[#D4AF37]/30">
                      {photoCount} Foto
                    </div>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-neutral-200 truncate">{p.title}</h4>
                    <p className="text-[10px] text-neutral-400 truncate">{p.location}</p>
                  </div>
                </div>

                <div className="pt-2.5 mt-2 border-t border-neutral-800/80 flex items-center justify-between gap-2">
                  <button
                    onClick={() => handleOpenPhotoStudio(p.id)}
                    className="flex-1 py-1.5 px-2 rounded text-[11px] font-semibold text-[#F5D76E] bg-[#141414] hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 transition-colors flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Kelola Foto</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Actions Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <button
          onClick={() => onNavigateTab('projects')}
          className="p-3.5 rounded-xl bg-[#131313] border border-neutral-800 hover:border-[#D4AF37]/50 text-left transition-all group flex items-center justify-between"
        >
          <div>
            <div className="text-xs text-[#D4AF37] font-semibold">Kelola Proyek</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Input & status fisik</div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#F5D76E] transition-colors" />
        </button>

        <button
          onClick={() => onNavigateTab('media')}
          className="p-3.5 rounded-xl bg-[#131313] border border-neutral-800 hover:border-[#D4AF37]/50 text-left transition-all group flex items-center justify-between"
        >
          <div>
            <div className="text-xs text-[#F5D76E] font-semibold">Galeri & Foto</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Upload & hapus foto</div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#F5D76E] transition-colors" />
        </button>

        <button
          onClick={() => onNavigateTab('reports')}
          className="p-3.5 rounded-xl bg-[#131313] border border-neutral-800 hover:border-[#D4AF37]/50 text-left transition-all group flex items-center justify-between"
        >
          <div>
            <div className="text-xs text-[#D4AF37] font-semibold">Laporan Bulanan</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Jan - Des & Mutu QC</div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#F5D76E] transition-colors" />
        </button>

        <button
          onClick={() => onNavigateTab('admins')}
          className="p-3.5 rounded-xl bg-[#131313] border border-[#D4AF37]/30 hover:border-[#D4AF37] text-left transition-all group flex items-center justify-between"
        >
          <div>
            <div className="text-xs text-[#F5D76E] font-semibold">Kelola Admin</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">Tambah staf & wewenang</div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#F5D76E] transition-colors" />
        </button>

        <button
          onClick={() => onNavigateTab('profile')}
          className="p-3.5 rounded-xl bg-[#131313] border border-neutral-800 hover:border-[#D4AF37]/50 text-left transition-all group flex items-center justify-between"
        >
          <div>
            <div className="text-xs text-neutral-300 font-semibold">Profil & Legal</div>
            <div className="text-[10px] text-neutral-400 mt-0.5">SK Menkumham, NIB</div>
          </div>
          <ArrowUpRight className="w-3.5 h-3.5 text-neutral-500 group-hover:text-[#F5D76E] transition-colors" />
        </button>
      </div>

      {/* Recent Projects Table Preview */}
      <div className="bg-[#101010] border border-neutral-800 rounded-xl overflow-hidden shadow-lg">
        <div className="px-6 py-4 border-b border-neutral-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-neutral-100 font-serif-luxury">
            Daftar Proyek Terkini
          </h3>
          <button
            onClick={() => onNavigateTab('projects')}
            className="text-xs text-[#F5D76E] hover:underline"
          >
            Lihat Semua Proyek →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#151515] text-neutral-400 border-b border-neutral-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3">Thumbnail</th>
                <th className="px-5 py-3">Nama Proyek</th>
                <th className="px-5 py-3">Kategori</th>
                <th className="px-5 py-3">Lokasi</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Publikasi</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              {projects.slice(0, 5).map((p) => (
                <tr key={p.id} className="hover:bg-[#151515]/70 transition-colors">
                  <td className="px-5 py-3">
                    <img
                      src={p.cover_image}
                      alt={p.title}
                      referrerPolicy="no-referrer"
                      className="w-12 h-9 object-cover rounded border border-neutral-800"
                    />
                  </td>
                  <td className="px-5 py-3 font-semibold text-neutral-100">{p.title}</td>
                  <td className="px-5 py-3 text-neutral-400">{p.category}</td>
                  <td className="px-5 py-3 text-neutral-400">{p.location}</td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                        p.status === 'Selesai'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800'
                          : p.status === 'Dalam pengerjaan'
                          ? 'bg-amber-950/60 text-[#F5D76E] border border-amber-800'
                          : 'bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      {p.status}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                        p.published_status === 'Published'
                          ? 'bg-emerald-950/60 text-emerald-300'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {p.published_status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => onOpenProjectForm(p.id)}
                      className="px-2.5 py-1 rounded bg-[#1C1C1C] border border-[#D4AF37]/30 text-[#F5D76E] hover:bg-[#D4AF37]/20 transition-all"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real-time Project Comments Moderation for Owner */}
      <RealtimeCommentsSection
        targetId="all"
        targetTitle="Semua Diskusi Proyek & Ulasan Publik (Panel Pemilik)"
        isAdminView={true}
      />

      {/* Owner Building Photo Studio Modal */}
      <OwnerPhotoManagerModal
        isOpen={isPhotoStudioOpen}
        onClose={() => setIsPhotoStudioOpen(false)}
        defaultProjectId={selectedBuildingId}
      />
    </div>
  );
};
