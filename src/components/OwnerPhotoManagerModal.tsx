import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import {
  uploadCompressedImage,
  validateImageUrlInput,
} from '../utils/imageUploadService';
import { SafeImage } from './SafeImage';
import {
  Upload,
  Link as LinkIcon,
  Trash2,
  CheckCircle2,
  Image as ImageIcon,
  Star,
  X,
  Building,
  Layers,
  Sparkles,
  Maximize2,
  AlertTriangle,
} from 'lucide-react';

interface OwnerPhotoManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultProjectId?: string;
}

export const OwnerPhotoManagerModal: React.FC<OwnerPhotoManagerModalProps> = ({
  isOpen,
  onClose,
  defaultProjectId,
}) => {
  const {
    projects,
    updateProject,
    addProjectImage,
    deleteProjectImage,
    setProjectCoverImage,
    addMediaImage,
    notify,
  } = useData();

  // Selected building project
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    defaultProjectId || (projects[0]?.id || '')
  );

  useEffect(() => {
    if (isOpen) {
      setSelectedProjectId((prev) => defaultProjectId || prev || projects[0]?.id || '');
    }
  }, [isOpen, defaultProjectId, projects]);

  // Tab: upload file vs URL input
  const [uploadMode, setUploadMode] = useState<'upload' | 'url'>('upload');

  // URL state
  const [urlInput, setUrlInput] = useState('');
  const [photoCaption, setPhotoCaption] = useState('');
  const [photoCategory, setPhotoCategory] = useState<string>('Eksterior Bangunan');

  // Upload loading state
  const [isProcessing, setIsProcessing] = useState(false);
  const [deleteConfirmImg, setDeleteConfirmImg] = useState<string | null>(null);
  const [previewLightbox, setPreviewLightbox] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentProject = projects.find((p) => p.id === selectedProjectId);

  // All images belonging to current project
  const projectImages: string[] = currentProject
    ? Array.from(new Set([currentProject.cover_image, ...(currentProject.gallery_images || [])])).filter(Boolean)
    : [];

  // Handle local files upload with compression & persistent server upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedProjectId) return;

    setIsProcessing(true);
    let successCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) continue;

        // Upload image directly to Cloudinary and persist secure_url into Neon PostgreSQL
        const { url, compressedSizeKb } = await uploadCompressedImage(file, {
          maxWidth: 1600,
          maxHeight: 1200,
          quality: 0.82,
        });

        if (url) {
          // Add to project gallery
          await addProjectImage(selectedProjectId, url);

          // Also register to general media library tied to this project
          await addMediaImage({
            url,
            name: `${currentProject?.title || 'Bangunan'} - ${file.name.replace(/\.[^/.]+$/, '')}`,
            category: 'proyek',
            project_id: selectedProjectId,
            size_kb: compressedSizeKb,
          });

          successCount++;
        }
      }

      if (successCount > 0) {
        notify(`Berhasil menambahkan ${successCount} foto baru ke bangunan ${currentProject?.title}!`, 'success');
      }
    } catch (err: any) {
      console.error('Upload error', err);
      notify(err?.message || 'Gagal mengunggah foto. Silakan coba lagi.', 'error');
    } finally {
      setIsProcessing(false);
      // Reset input
      e.target.value = '';
    }
  };

  // Handle URL addition
  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim() || !selectedProjectId) return;

    const validation = validateImageUrlInput(urlInput);
    if (!validation.valid) {
      notify(validation.error || 'URL foto tidak valid.', 'error');
      return;
    }

    setIsProcessing(true);
    try {
      const cleanUrl = validation.normalized;
      await addProjectImage(selectedProjectId, cleanUrl);

      await addMediaImage({
        url: cleanUrl,
        name: photoCaption.trim() || `${currentProject?.title} - ${photoCategory}`,
        category: 'proyek',
        project_id: selectedProjectId,
        size_kb: 350,
      });

      notify(`Foto bangunan berhasil dimasukkan!`, 'success');
      setUrlInput('');
      setPhotoCaption('');
    } catch {
      notify('Gagal menambahkan foto dari URL', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Handle setting as main cover photo
  const handleSetCover = async (imgUrl: string) => {
    if (!selectedProjectId) return;
    await setProjectCoverImage(selectedProjectId, imgUrl);
    notify('Foto berhasil dijadikan sampul utama bangunan!', 'success');
  };

  // Handle photo deletion
  const handleDeletePhoto = async () => {
    if (!selectedProjectId || !deleteConfirmImg) return;
    await deleteProjectImage(selectedProjectId, deleteConfirmImg);
    notify('Foto bangunan telah dihapus.', 'info');
    setDeleteConfirmImg(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-[#121212] border border-[#D4AF37]/40 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-neutral-800 bg-[#161616] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5D76E]">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold font-serif-luxury text-neutral-100 flex items-center gap-2">
                <span>Studio Unggah Foto Bangunan Pemilik</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#F5D76E] border border-[#D4AF37]/30">
                  Akses Pemilik
                </span>
              </h2>
              <p className="text-xs text-neutral-400">
                Pilih bangunan, masukkan foto baru dari galeri/kamera atau link URL, dan kelola foto yang tampil di website.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Step 1: Select Target Building */}
          <div className="bg-[#181818] p-4 rounded-xl border border-neutral-800 space-y-3">
            <label className="text-xs font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#D4AF37]" />
              <span>1. Pilih Bangunan / Proyek Tujuan</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#121212] border border-neutral-700 rounded-lg text-neutral-100 text-xs focus:outline-none focus:border-[#D4AF37]"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.location}) — [{p.status}]
                    </option>
                  ))}
                </select>
              </div>

              {currentProject && (
                <div className="text-xs text-neutral-400 flex items-center gap-2 bg-[#141414] px-3 py-2 rounded-lg border border-neutral-800">
                  <span className="text-emerald-400 font-bold">{projectImages.length} Foto</span>
                  <span>terdaftar di proyek ini</span>
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Upload or Add Photos */}
          <div className="bg-[#181818] p-5 rounded-xl border border-neutral-800 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#D4AF37]" />
                <span>2. Masukkan Foto Bangunan Baru</span>
              </label>

              {/* Mode Switcher */}
              <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center bg-[#121212] p-1 rounded-lg border border-neutral-700 text-xs">
                <button
                  type="button"
                  onClick={() => setUploadMode('upload')}
                  className={`px-3 py-1.5 rounded transition-colors flex items-center justify-center gap-1.5 ${
                    uploadMode === 'upload'
                      ? 'bg-[#D4AF37] text-black font-bold shadow'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah dari File / HP</span>
                </button>
                <button
                  type="button"
                  onClick={() => setUploadMode('url')}
                  className={`px-3 py-1.5 rounded transition-colors flex items-center justify-center gap-1.5 ${
                    uploadMode === 'url'
                      ? 'bg-[#D4AF37] text-black font-bold shadow'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <LinkIcon className="w-3.5 h-3.5" />
                  <span>Masukkan Link Foto</span>
                </button>
              </div>
            </div>

            {/* Mode 1: File Upload */}
            {uploadMode === 'upload' && (
              <div className="space-y-3">
                <label className="block border-2 border-dashed border-[#D4AF37]/50 hover:border-[#D4AF37] rounded-xl p-6 text-center cursor-pointer transition-all bg-[#141414]/60 hover:bg-[#141414] group">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="p-3 rounded-full bg-[#D4AF37]/15 text-[#F5D76E] group-hover:scale-110 transition-transform">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-neutral-200">
                      Klik untuk Pilih Foto Bangunan dari Komputer atau HP
                    </div>
                    <div className="text-[11px] text-neutral-400 max-w-md">
                      Mendukung format JPG, PNG, WEBP. Bisa memilih banyak foto sekaligus. Foto otomatis dioptimalkan agar ringan dan jernih.
                    </div>
                    <div className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] group-hover:brightness-110 shadow-md">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{isProcessing ? 'Mengunggah & Menyimpan...' : 'Pilih Foto dari Galeri / Kamera'}</span>
                    </div>
                  </div>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    disabled={isProcessing}
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            )}

            {/* Mode 2: URL Input */}
            {uploadMode === 'url' && (
              <form onSubmit={handleAddUrl} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-neutral-300 font-medium mb-1">
                      Link URL Foto (HTTPS)
                    </label>
                    <input
                      type="url"
                      required
                      placeholder="https://images.unsplash.com/... atau link foto"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      className="w-full px-3 py-2 bg-[#121212] border border-neutral-700 rounded text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-300 font-medium mb-1">
                      Kategori Foto Bangunan
                    </label>
                    <select
                      value={photoCategory}
                      onChange={(e) => setPhotoCategory(e.target.value)}
                      className="w-full px-3 py-2 bg-[#121212] border border-neutral-700 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="Eksterior Bangunan">Eksterior & Fasad Depan</option>
                      <option value="Interior Ruang Utama">Interior & Ruang Tamu</option>
                      <option value="Struktur & Konstruksi">Struktur & Rangka Beton</option>
                      <option value="Sebelum Renovasi">Dokumentasi Sebelum Renovasi</option>
                      <option value="Progres Lapangan">Progres Pengerjaan Lapangan</option>
                      <option value="Hasil Selesai">Hasil Selesai (Serah Terima)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <input
                    type="text"
                    placeholder="Keterangan singkat foto (opsional)..."
                    value={photoCaption}
                    onChange={(e) => setPhotoCaption(e.target.value)}
                    className="flex-1 px-3 py-2 bg-[#121212] border border-neutral-700 rounded text-neutral-100 text-xs placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="submit"
                    disabled={isProcessing || !urlInput.trim()}
                    className="px-4 py-2 rounded text-xs font-bold text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 disabled:opacity-50 transition-all shrink-0"
                  >
                    {isProcessing ? 'Menyimpan...' : '+ Tambahkan Foto'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Step 3: Visual Photo Gallery & Delete Control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                <span>3. Galeri Foto Terpasang Pada Proyek Ini ({projectImages.length} Foto Siap Di-Slide)</span>
              </label>
              <div className="flex items-center gap-2">
                {projectImages.length > 1 && (
                  <button
                    type="button"
                    onClick={async () => {
                      if (!currentProject) return;
                      const VILLA_PATTERNS = [
                        'hero_luxury_modern_mansion',
                        '1600585154340-be6161a56a0c',
                        '1600596542815-ffad4c1539a9',
                        '1600607687939-ce8a6c25118c',
                        'project_house_modern_minimalist',
                        '1600585152220-90363fe7e115',
                        '1600566753376-12c8ab7fb75b',
                        'project_facade_renovation_classic',
                      ];
                      const clean = projectImages.filter((img) => !VILLA_PATTERNS.some((vp) => img.includes(vp)));
                      const finalImages = clean.length > 0 ? clean : [currentProject.cover_image];
                      await updateProject(currentProject.id, {
                        gallery_images: finalImages,
                      });
                      notify('Foto rumah lain berhasil dibersihkan dari proyek ini!', 'success');
                    }}
                    className="px-2.5 py-1 rounded bg-red-950/70 hover:bg-red-900 border border-red-800 text-red-300 text-[10px] font-semibold flex items-center gap-1 transition-colors"
                    title="Hapus foto bawaan rumah lain agar slide hanya foto proyek ini"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Bersihkan Foto Rumah Lain</span>
                  </button>
                )}
                <span className="text-[11px] text-neutral-400 hidden sm:inline">
                  Arahkan kursor / klik untuk hapus foto atau jadikan sampul
                </span>
              </div>
            </div>

            {projectImages.length === 0 ? (
              <div className="p-8 text-center bg-[#151515] rounded-xl border border-neutral-800 text-neutral-500 text-xs">
                Belum ada foto yang dimasukkan untuk bangunan ini. Silakan unggah foto di atas.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                {projectImages.map((imgUrl, idx) => {
                  const isCover = currentProject?.cover_image === imgUrl;
                  return (
                    <div
                      key={idx}
                      className={`relative group aspect-[4/3] rounded-xl overflow-hidden border bg-neutral-900 shadow-md transition-all ${
                        isCover
                          ? 'border-[#F5D76E] ring-2 ring-[#D4AF37]/50'
                          : 'border-neutral-800 hover:border-neutral-600'
                      }`}
                    >
                      <SafeImage
                        src={imgUrl}
                        alt={`Bangunan ${idx + 1}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Cover Badge */}
                      {isCover && (
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-gradient-to-r from-[#F5D76E] to-[#D4AF37] text-black font-extrabold text-[9px] uppercase tracking-wider shadow flex items-center gap-1">
                          <Star className="w-3 h-3 fill-black" />
                          <span>Sampul Utama</span>
                        </div>
                      )}

                      {/* Mobile action bar (visible always on mobile touch, while desktop uses hover overlay) */}
                      <div className="absolute top-2 right-2 flex items-center gap-1 z-10 sm:hidden">
                        <button
                          type="button"
                          onClick={() => setPreviewLightbox(imgUrl)}
                          className="p-1 rounded bg-black/85 text-white border border-neutral-700 text-[10px]"
                          title="Perbesar Foto"
                        >
                          <Maximize2 className="w-3 h-3 text-[#F5D76E]" />
                        </button>
                        {!isCover && (
                          <button
                            type="button"
                            onClick={() => handleSetCover(imgUrl)}
                            className="p-1 rounded bg-[#D4AF37] text-black text-[10px] font-bold"
                            title="Jadikan Sampul"
                          >
                            <Star className="w-3 h-3 fill-black" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmImg(imgUrl)}
                          className="p-1 rounded bg-red-600 text-white text-[10px]"
                          title="Hapus Foto"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>

                      {/* Numbering */}
                      <div className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-black/70 text-[9px] font-mono text-neutral-300">
                        #{idx + 1}
                      </div>

                      {/* Action buttons overlay for desktop hover */}
                      <div className="hidden sm:flex absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex-col items-center justify-center gap-1.5">
                        {/* Preview */}
                        <button
                          type="button"
                          onClick={() => setPreviewLightbox(imgUrl)}
                          className="px-2.5 py-1 rounded bg-neutral-800 hover:bg-neutral-700 text-white text-[10px] w-full flex items-center justify-center gap-1"
                        >
                          <Maximize2 className="w-3 h-3 text-[#F5D76E]" />
                          <span>Perbesar Foto</span>
                        </button>

                        {/* Set Cover */}
                        {!isCover && (
                          <button
                            type="button"
                            onClick={() => handleSetCover(imgUrl)}
                            className="px-2.5 py-1 rounded bg-[#D4AF37] hover:brightness-110 text-black font-bold text-[10px] w-full flex items-center justify-center gap-1"
                          >
                            <Star className="w-3 h-3" />
                            <span>Jadikan Sampul</span>
                          </button>
                        )}

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmImg(imgUrl)}
                          className="px-2.5 py-1 rounded bg-red-600 hover:bg-red-500 text-white font-medium text-[10px] w-full flex items-center justify-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Hapus Foto</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-[#161616] border-t border-neutral-800 flex items-center justify-between text-xs shrink-0">
          <div className="text-neutral-400">
            Foto yang dimasukkan langsung tersimpan dan tampil pada portofolio publik.
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg font-bold text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 transition-all shadow-md"
          >
            Selesai
          </button>
        </div>
      </div>

      {/* Delete Confirmation Alert */}
      {deleteConfirmImg && (
        <div className="fixed inset-0 z-60 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#1C1C1C] border border-red-500/50 rounded-xl p-5 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h4 className="text-sm font-bold text-white">Hapus Foto Bangunan Ini?</h4>
            </div>
            <p className="text-xs text-neutral-300">
              Foto ini akan dihapus dari galeri bangunan{' '}
              <strong className="text-white">{currentProject?.title}</strong>. Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="w-full h-24 rounded-lg overflow-hidden border border-neutral-800 bg-black">
              <SafeImage
                src={deleteConfirmImg}
                alt="Foto akan dihapus"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmImg(null)}
                className="px-3 py-1.5 rounded text-xs text-neutral-400 hover:text-white bg-neutral-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeletePhoto}
                className="px-3.5 py-1.5 rounded text-xs font-bold text-white bg-red-600 hover:bg-red-500"
              >
                Ya, Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Preview */}
      {previewLightbox && (
        <div
          className="fixed inset-0 z-60 bg-black/90 flex items-center justify-center p-4 cursor-pointer"
          onClick={() => setPreviewLightbox(null)}
        >
          <div className="relative max-w-4xl max-h-[85vh]">
            <SafeImage
              src={previewLightbox}
              alt="Preview"
              className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl border border-[#D4AF37]/40"
            />
            <button
              onClick={() => setPreviewLightbox(null)}
              className="absolute top-2 right-2 p-1.5 rounded-full bg-black/80 text-white hover:text-[#F5D76E]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
