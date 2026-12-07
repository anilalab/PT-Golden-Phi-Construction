import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { MediaImage } from '../../types/database';
import { ImageLightbox } from '../../components/ImageLightbox';
import { uploadCompressedImage } from '../../utils/imageUploadService';
import {
  Upload,
  Trash2,
  Maximize2,
  Copy,
  Check,
  Plus,
  Image as ImageIcon,
  FolderKanban,
  CheckCircle2,
  AlertTriangle,
  X,
} from 'lucide-react';

export const AdminMediaLibrary: React.FC = () => {
  const {
    mediaImages,
    addMediaImage,
    deleteMediaImage,
    projects,
    addProjectImage,
    setProjectCoverImage,
    notify,
  } = useData();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [assignModalImage, setAssignModalImage] = useState<MediaImage | null>(null);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');

  // Insert by URL modal state
  const [isUrlModalOpen, setIsUrlModalOpen] = useState(false);
  const [inputUrl, setInputUrl] = useState('');
  const [inputName, setInputName] = useState('');
  const [inputCat, setInputCat] = useState('proyek');
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  // Lightbox
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const filteredImages = mediaImages.filter((img) => {
    if (selectedCategory === 'all') return true;
    return img.category === selectedCategory;
  });

  const handleInsertUrl = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputUrl.trim() || !inputName.trim()) {
      notify('Nama dan URL gambar wajib diisi.', 'error');
      return;
    }
    addMediaImage({
      url: inputUrl.trim(),
      name: inputName.trim(),
      category: inputCat,
      size_kb: 450,
    });
    setInputUrl('');
    setInputName('');
    setIsUrlModalOpen(false);
  };

  const uploadSelectedFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setIsUploading(true);
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (!file.type.startsWith('image/')) {
          notify(`File "${file.name}" bukan format gambar yang didukung.`, 'error');
          continue;
        }
        try {
          const { url, compressedSizeKb } = await uploadCompressedImage(file, {
            maxWidth: 1600,
            maxHeight: 1200,
            quality: 0.82,
          });
          if (url) {
            await addMediaImage({
              url,
              name: file.name.replace(/\.[^/.]+$/, ''),
              category: 'proyek',
              size_kb: compressedSizeKb,
            });
          }
        } catch (err: any) {
          console.warn('Gagal memproses gambar:', file.name, err);
          notify(err?.message || `Gagal mengunggah foto "${file.name}".`, 'error');
        }
      }
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    await uploadSelectedFiles(files);
    e.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (isUploading) return;
    await uploadSelectedFiles(e.dataTransfer.files);
  };

  const handleCopyUrl = (img: MediaImage) => {
    navigator.clipboard.writeText(img.url);
    setCopiedId(img.id);
    notify('Link URL gambar disalin ke clipboard!', 'info');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleConfirmDelete = () => {
    if (deleteConfirmId) {
      deleteMediaImage(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };

  const handleAssignToProject = async (asCover: boolean) => {
    const targetProjectId = selectedProjectId || projects[0]?.id || '';
    if (!assignModalImage || !targetProjectId) return;
    if (asCover) {
      await setProjectCoverImage(targetProjectId, assignModalImage.url);
    } else {
      await addProjectImage(targetProjectId, assignModalImage.url);
    }
    setAssignModalImage(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div>
          <h1 className="text-2xl font-bold font-serif-luxury text-neutral-100">
            Manajemen Galeri & Foto Proyek
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Unggah foto dokumentasi baru, hapus gambar yang tidak terpakai, dan atur sampul proyek.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Direct URL Input Trigger */}
          <button
            onClick={() => setIsUrlModalOpen(true)}
            className="px-4 py-2.5 rounded-lg text-xs font-semibold text-neutral-200 bg-[#1A1A1A] hover:bg-[#252525] border border-neutral-700 hover:border-[#D4AF37] transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-[#F5D76E]" />
            <span>Masukkan URL Foto</span>
          </button>

          {/* Upload Trigger Button */}
          <label
            className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer shrink-0 ${
              isUploading ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>{isUploading ? 'Mengunggah...' : 'Unggah Foto Baru'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              disabled={isUploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Upload Drag & Drop Banner */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`p-6 rounded-2xl bg-[#111111] border border-dashed text-center space-y-3 transition-colors ${
          isDragging ? 'border-[#F5D76E] bg-[#181818]' : 'border-[#D4AF37]/40'
        }`}
      >
        <div className="w-12 h-12 rounded-full bg-[#1A1A1A] border border-[#D4AF37]/30 flex items-center justify-center mx-auto text-[#F5D76E]">
          <ImageIcon className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-neutral-200">
            {isUploading
              ? 'Sedang Mengunggah Foto ke Cloud...'
              : 'Tarik & Lepas Foto di Sini, atau Pilih dari Perangkat'}
          </h3>
          <p className="text-xs text-neutral-400 mt-1">
            Mendukung file JPG, PNG, WEBP (bisa unggah beberapa foto sekaligus).
          </p>
        </div>
        <div>
          <label
            className={`inline-flex items-center gap-2 px-4 py-2 rounded bg-[#181818] border border-neutral-700 hover:border-[#D4AF37] text-xs font-semibold text-[#F5D76E] cursor-pointer transition-colors ${
              isUploading ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isUploading ? 'Mengunggah...' : 'Pilih File Gambar'}</span>
            <input
              type="file"
              multiple
              accept="image/*"
              disabled={isUploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Filter Category Pills */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs pb-1">
          {[
            { id: 'all', label: 'Semua Foto' },
            { id: 'proyek', label: 'Proyek Rumah' },
            { id: 'interior', label: 'Interior Specialist' },
            { id: 'arsitektur', label: 'Arsitektur & Fasad' },
            { id: 'laporan', label: 'Dokumentasi Mutu' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                selectedCategory === cat.id
                  ? 'bg-[#D4AF37] text-black font-semibold'
                  : 'bg-[#141414] text-neutral-400 hover:text-white border border-neutral-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="text-xs text-neutral-400 font-mono">
          Total: <strong className="text-[#F5D76E]">{filteredImages.length}</strong> Foto Tersimpan
        </div>
      </div>

      {/* Media Grid Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredImages.map((img, idx) => (
          <div
            key={img.id}
            className="group relative rounded-xl bg-[#121212] border border-neutral-800 hover:border-[#D4AF37]/60 overflow-hidden flex flex-col justify-between transition-all duration-200 shadow-md"
          >
            {/* Image Preview Container */}
            <div className="relative aspect-[4/3] w-full bg-neutral-900 overflow-hidden">
              <img
                src={img.url}
                alt={img.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setLightboxIndex(idx);
                    setLightboxOpen(true);
                  }}
                  className="p-2 rounded-full bg-black/80 text-[#F5D76E] hover:bg-[#D4AF37] hover:text-black transition-colors"
                  title="Lihat Penuh"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setAssignModalImage(img)}
                  className="p-2 rounded-full bg-black/80 text-white hover:bg-neutral-700 transition-colors"
                  title="Tugaskan ke Proyek"
                >
                  <FolderKanban className="w-4 h-4" />
                </button>
              </div>

              {/* Delete Icon Button on Top-Right */}
              <button
                onClick={() => setDeleteConfirmId(img.id)}
                className="absolute top-2 right-2 p-1.5 rounded-lg bg-red-950/80 border border-red-700/60 text-red-200 hover:bg-red-600 hover:text-white transition-all shadow-md"
                title="Hapus Foto Ini"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Meta Footer */}
            <div className="p-3 text-[11px] space-y-1">
              <div className="font-semibold text-neutral-200 truncate" title={img.name}>
                {img.name}
              </div>
              <div className="flex items-center justify-between text-neutral-500 text-[10px]">
                <span className="capitalize">{img.category}</span>
                <span>{img.size_kb ? `${img.size_kb} KB` : 'HD'}</span>
              </div>
              <div className="pt-2 flex items-center justify-between border-t border-neutral-900">
                <button
                  onClick={() => handleCopyUrl(img)}
                  className="text-neutral-400 hover:text-[#F5D76E] flex items-center gap-1"
                >
                  {copiedId === img.id ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedId === img.id ? 'Tersalin' : 'Link'}</span>
                </button>

                <button
                  onClick={() => setAssignModalImage(img)}
                  className="text-[#D4AF37] hover:underline"
                >
                  Gunakan
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Assign Image to Project Modal */}
      {assignModalImage && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-[#D4AF37]/50 rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <h3 className="text-sm font-bold text-neutral-100 font-serif-luxury">
                Gunakan Foto pada Proyek
              </h3>
              <button onClick={() => setAssignModalImage(null)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="aspect-[16/9] rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900">
              <img
                src={assignModalImage.url}
                alt="Selected"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Pilih Proyek Sasaran:
                </label>
                <select
                  value={selectedProjectId || projects[0]?.id || ''}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-neutral-800 rounded text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.location})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => handleAssignToProject(true)}
                  className="py-2.5 rounded font-bold uppercase tracking-wider text-black bg-[#D4AF37] hover:brightness-110 text-center"
                >
                  Jadikan Sampul Utama
                </button>
                <button
                  type="button"
                  onClick={() => handleAssignToProject(false)}
                  className="py-2.5 rounded font-semibold text-neutral-200 bg-[#222222] hover:bg-neutral-700 text-center border border-neutral-700"
                >
                  Tambahkan ke Galeri
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h4 className="text-base font-bold text-neutral-100">Hapus Foto Permanen</h4>
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus foto ini dari sistem? Foto yang dihapus tidak akan
              dapat dipulihkan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded text-xs bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
              >
                Ya, Hapus Foto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Insert Image by URL Modal */}
      {isUrlModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-[#D4AF37]/50 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
                Masukkan URL / Link Foto
              </h3>
              <button onClick={() => setIsUrlModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleInsertUrl} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Nama / Label Foto *
                </label>
                <input
                  type="text"
                  required
                  value={inputName}
                  onChange={(e) => setInputName(e.target.value)}
                  placeholder="Contoh: Fasad Depan Modern Minimalist"
                  className="w-full px-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  URL / Path Gambar *
                </label>
                <input
                  type="text"
                  required
                  value={inputUrl}
                  onChange={(e) => setInputUrl(e.target.value)}
                  placeholder="https://... atau /src/assets/..."
                  className="w-full px-3.5 py-2.5 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Kategori Foto
                </label>
                <select
                  value={inputCat}
                  onChange={(e) => setInputCat(e.target.value)}
                  className="w-full px-3 py-2 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="proyek">Proyek Rumah</option>
                  <option value="interior">Interior Specialist</option>
                  <option value="arsitektur">Arsitektur & Fasad</option>
                  <option value="laporan">Dokumentasi Mutu</option>
                </select>
              </div>

              {inputUrl && (
                <div className="space-y-1">
                  <div className="text-[10px] text-neutral-400">Pratinjau:</div>
                  <div className="aspect-[16/9] rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900">
                    <img
                      src={inputUrl}
                      alt="Preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://placehold.co/600x400/111/D4AF37?text=URL+Foto+GPC';
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsUrlModalOpen(false)}
                  className="px-4 py-2 rounded text-xs bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded text-xs font-bold uppercase tracking-wider text-black bg-[#D4AF37] hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  Simpan Foto ke Galeri
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox */}
      <ImageLightbox
        isOpen={lightboxOpen}
        images={filteredImages.map((img) => img.url)}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
        onIndexChange={setLightboxIndex}
        title={filteredImages[lightboxIndex]?.name}
      />
    </div>
  );
};
