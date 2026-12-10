import React, { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { Project, ProjectCategory, ProjectWorkStatus, PublicationStatus } from '../../types/database';
import {
  uploadCompressedImage,
  validateImageUrlInput,
  isBlockedImageDataUrl,
  optimizeCloudinaryUrl,
} from '../../utils/imageUploadService';
import { ProjectCardImageSlider } from '../../components/ProjectCardImageSlider';
import { SafeImage } from '../../components/SafeImage';
import {
  ArrowLeft,
  Save,
  Upload,
  X,
  Image as ImageIcon,
  CheckCircle2,
  Trash2,
  Plus,
  Layers,
  Star,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Info,
  Eye,
  Sparkles,
  Building2,
  RefreshCw,
} from 'lucide-react';

const VILLA_TEMPLATES_PATTERN = [
  'hero_luxury_modern_mansion',
  '1600585154340-be6161a56a0c',
  '1600596542815-ffad4c1539a9',
  '1600607687939-ce8a6c25118c',
  'project_house_modern_minimalist',
  '1600585152220-90363fe7e115',
  '1600566753376-12c8ab7fb75b',
  'project_facade_renovation_classic',
  '1600573472592-401b489a3cdc',
  '1600585154526-990dced4db0d',
  '1600607687920-4e2a09cf159d',
  '1600585154363-67eb9e2e2099',
  '1600566753190-17f0baa2a6c3',
  'project_interior_luxury_living',
];

const BNI_BANKING_PHOTOS = [
  'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1600&q=80',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80',
];

interface AdminProjectFormProps {
  projectId?: string;
  onClose: () => void;
}

export const AdminProjectForm: React.FC<AdminProjectFormProps> = ({
  projectId,
  onClose,
}) => {
  const { projects, addProject, updateProject, notify } = useData();

  const existingProject = projectId ? projects.find((p) => p.id === projectId) : null;

  // Form states
  const [title, setTitle] = useState(existingProject?.title || '');
  const [slug, setSlug] = useState(existingProject?.slug || '');
  const [category, setCategory] = useState<ProjectCategory>(
    existingProject?.category || 'Pembangunan rumah'
  );
  const [location, setLocation] = useState(existingProject?.location || '');
  const [year, setYear] = useState<number>(existingProject?.year || 2026);
  const [status, setStatus] = useState<ProjectWorkStatus>(
    existingProject?.status || 'Dalam pengerjaan'
  );
  const [publishedStatus, setPublishedStatus] = useState<PublicationStatus>(
    existingProject?.published_status || 'Published'
  );
  const [shortDesc, setShortDesc] = useState(existingProject?.short_desc || '');
  const [fullDesc, setFullDesc] = useState(existingProject?.full_desc || '');
  const [landArea, setLandArea] = useState(existingProject?.land_area || '');
  const [buildingArea, setBuildingArea] = useState(existingProject?.building_area || '');
  const [clientType, setClientType] = useState(existingProject?.client_type || 'Private Residence');

  // Images state (Ensures NO cross-contamination of other houses!)
  const [coverImage, setCoverImage] = useState<string>(
    existingProject?.cover_image || ''
  );
  const [galleryImages, setGalleryImages] = useState<string[]>(() => {
    if (existingProject?.gallery_images && existingProject.gallery_images.length > 0) {
      return existingProject.gallery_images;
    }
    if (existingProject?.cover_image) {
      return [existingProject.cover_image];
    }
    return [];
  });
  const [beforeImage, setBeforeImage] = useState(existingProject?.before_image || '');
  const [progressImage, setProgressImage] = useState(existingProject?.progress_image || '');
  const [afterImage, setAfterImage] = useState(existingProject?.after_image || '');

  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  // Auto-generate slug when title changes (if not manual)
  useEffect(() => {
    if (!existingProject && title) {
      setSlug(
        title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      );
    }
  }, [title, existingProject]);

  // Handle local image file upload with compression & persistent server upload
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'cover' | 'gallery' | 'before' | 'progress' | 'after'
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    let hasCover = Boolean(coverImage);
    let uploadedCount = 0;

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        try {
          const { url } = await uploadCompressedImage(file, {
            maxWidth: 1600,
            maxHeight: 1200,
            quality: 0.82,
          });

          if (url) {
            uploadedCount++;
            if (target === 'cover') {
              hasCover = true;
              setCoverImage(url);
              setGalleryImages((prev) => {
                const cleanPrev = prev.filter((img) => img !== url);
                return [url, ...cleanPrev];
              });
            } else if (target === 'gallery') {
              if (!hasCover) {
                hasCover = true;
                setCoverImage(url);
              }
              setGalleryImages((prev) => (prev.includes(url) ? prev : [...prev, url]));
            } else if (target === 'before') {
              setBeforeImage(url);
            } else if (target === 'progress') {
              setProgressImage(url);
            } else if (target === 'after') {
              setAfterImage(url);
            }
          }
        } catch (err: any) {
          console.warn('Gagal memproses gambar:', file.name, err);
          notify(
            err?.message || `Gagal mengunggah foto "${file.name}". Pastikan format JPG/PNG/WEBP valid.`,
            'error'
          );
        }
      }

      if (uploadedCount > 0) {
        if (target === 'cover') {
          notify('Foto sampul berhasil diunggah & dijadikan Slide #1!', 'success');
        } else if (target === 'gallery') {
          notify(`${uploadedCount} foto berhasil ditambahkan ke galeri slide proyek ini!`, 'success');
        } else {
          notify('Foto dokumentasi tahapan berhasil diunggah!', 'success');
        }
      }
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const handleSetCover = (img: string) => {
    setCoverImage(img);
    setGalleryImages((prev) => {
      const others = prev.filter((item) => item !== img);
      return [img, ...others];
    });
    notify('Foto ini berhasil dijadikan Sampul Utama & Slide #1!', 'success');
  };

  const handleMoveSlide = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= galleryImages.length) return;
    const copy = [...galleryImages];
    const [moved] = copy.splice(fromIndex, 1);
    copy.splice(toIndex, 0, moved);
    setGalleryImages(copy);
    if (copy[0]) {
      setCoverImage(copy[0]);
    }
  };

  const handleRemoveGalleryImage = (index: number) => {
    const removedImg = galleryImages[index];
    const updated = galleryImages.filter((_, i) => i !== index);
    setGalleryImages(updated);
    if (coverImage === removedImg) {
      setCoverImage(updated.length > 0 ? updated[0] : '');
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    const validation = validateImageUrlInput(trimmed);
    if (!validation.valid) {
      notify(validation.error || 'URL gambar tidak valid.', 'error');
      return;
    }
    const cleanUrl = validation.normalized;
    setGalleryImages((prev) => {
      if (prev.includes(cleanUrl)) return prev;
      const next = [...prev, cleanUrl];
      if (!coverImage) {
        setCoverImage(cleanUrl);
      }
      return next;
    });
    setNewGalleryUrl('');
    notify('Foto Cloudinary berhasil ditambahkan ke slide galeri!', 'success');
  };

  const handleKeepOnlyCover = () => {
    if (coverImage) {
      setGalleryImages([coverImage]);
      notify('Galeri berhasil dibersihkan! Hanya foto proyek ini yang tersisa.', 'info');
    }
  };

  const handlePurgeVillaPhotos = () => {
    const cleaned = galleryImages.filter(
      (img) => !VILLA_TEMPLATES_PATTERN.some((vp) => img.includes(vp))
    );
    const finalClean = cleaned.length > 0 ? cleaned : (coverImage ? [coverImage] : []);
    setGalleryImages(finalClean);
    notify('Foto rumah lain berhasil dibersihkan dari proyek ini.', 'info');
  };

  const handleApplyBniGallery = () => {
    setCategory('Bangunan komersial');
    setClientType('Bank BNI (PT Bank Negara Indonesia Persero Tbk)');
    const effectiveCover = coverImage && !VILLA_TEMPLATES_PATTERN.some((vp) => coverImage.includes(vp))
      ? coverImage
      : BNI_BANKING_PHOTOS[0];
    setCoverImage(effectiveCover);
    setGalleryImages(Array.from(new Set([effectiveCover, ...BNI_BANKING_PHOTOS])));
    notify('Galeri foto resmi cabang perbankan Bank BNI berhasil dipasang!', 'success');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      notify('Nama proyek dan lokasi wajib diisi.', 'error');
      return;
    }

    setSaving(true);
    try {
      const urlFields = [
        coverImage,
        beforeImage,
        progressImage,
        afterImage,
        ...galleryImages,
      ].filter(Boolean);
      if (urlFields.some((u) => isBlockedImageDataUrl(u))) {
        notify('Data gambar Base64 tidak diperbolehkan. Gunakan upload Cloudinary atau URL HTTPS.', 'error');
        setSaving(false);
        return;
      }

      const projectPayload = {
        title,
        slug: slug || title.toLowerCase().replace(/\s+/g, '-'),
        category,
        location,
        year: Number(year) || 2026,
        status,
        published_status: publishedStatus,
        short_desc: shortDesc,
        full_desc: fullDesc,
        cover_image: optimizeCloudinaryUrl(coverImage),
        gallery_images: galleryImages.map((img) => optimizeCloudinaryUrl(img)).filter(Boolean),
        before_image: beforeImage ? optimizeCloudinaryUrl(beforeImage) : undefined,
        progress_image: progressImage ? optimizeCloudinaryUrl(progressImage) : undefined,
        after_image: afterImage ? optimizeCloudinaryUrl(afterImage) : undefined,
        land_area: landArea || undefined,
        building_area: buildingArea || undefined,
        client_type: clientType || undefined,
      };

      if (existingProject) {
        await updateProject(existingProject.id, projectPayload);
      } else {
        await addProject(projectPayload);
      }
      onClose();
    } catch (err) {
      notify('Gagal menyimpan proyek.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
              {existingProject ? 'Edit Proyek Konstruksi' : 'Tambah Proyek Konstruksi Baru'}
            </h1>
            <p className="text-xs text-neutral-400">
              Isi data detail arsitektur, kelola foto sampul, dan dokumentasi tahapan.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving || uploadingPhotos}
          className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          <span>{uploadingPhotos ? 'Mengunggah Foto...' : saving ? 'Menyimpan...' : 'Simpan Proyek'}</span>
        </button>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-xs">
        {/* Left Column: Essential Info & Description (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-4">
            <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider">
              Informasi Umum Proyek
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Nama / Judul Proyek *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: The Golden Crest Villa & Residence"
                  className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Slug URL
                  </label>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="the-golden-crest-villa"
                    className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Kategori Proyek *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                    className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Pembangunan rumah">Pembangunan rumah</option>
                    <option value="Renovasi rumah">Renovasi rumah</option>
                    <option value="Interior">Interior Specialist</option>
                    <option value="Bangunan komersial">Bangunan komersial</option>
                    <option value="Proyek lainnya">Proyek lainnya</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Lokasi Wilayah *
                  </label>
                  <input
                    type="text"
                    required
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Sentul, Bogor"
                    className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Tahun Pengerjaan
                  </label>
                  <input
                    type="number"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Status Pengerjaan
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProjectWorkStatus)}
                    className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Perencanaan">Perencanaan</option>
                    <option value="Dalam pengerjaan">Dalam pengerjaan</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Deskripsi Ringkas (Kutipan Highlight)
                </label>
                <textarea
                  rows={2}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Ringkasan 1-2 kalimat untuk kartu portofolio..."
                  className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Deskripsi Lengkap Arsitektural & Konstruksi
                </label>
                <textarea
                  rows={5}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="Jelaskan spesifikasi pondasi, struktur beton, material fasad, konsep pencahayaan, tantangan teknis..."
                  className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Luas Bangunan (LB)
                  </label>
                  <input
                    type="text"
                    value={buildingArea}
                    onChange={(e) => setBuildingArea(e.target.value)}
                    placeholder="Contioh: 520 m²"
                    className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Luas Tanah (LT)
                  </label>
                  <input
                    type="text"
                    value={landArea}
                    onChange={(e) => setLandArea(e.target.value)}
                    placeholder="Contoh: 650 m²"
                    className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Tipe Klien
                  </label>
                  <input
                    type="text"
                    value={clientType}
                    onChange={(e) => setClientType(e.target.value)}
                    placeholder="Private Residence"
                    className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* PUSAT PENGELOLAAN FOTO PROYEK (RAPI, TERSTRUKTUR & BEBAS KONTAMINASI RUMAH LAIN) */}
          <div className="bg-[#101010] p-6 rounded-xl border border-[#D4AF37]/30 space-y-6">
            <div className="flex items-start justify-between flex-wrap gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[11px] font-bold text-[#F5D76E] uppercase tracking-wider mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Pengelolaan Foto & Slider Proyek</span>
                </div>
                <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
                  Dokumentasi & Galeri Slide Proyek Ini
                </h3>
                <p className="text-xs text-neutral-400 mt-1">
                  Atur foto sampul utama dan foto-foto sudut ruangan khusus proyek ini agar pengunjung dapat menggeser (slide) foto dengan rapi dan tidak bercampur dengan bangunan lain.
                </p>
              </div>

              {/* BNI Special Quick Action if BNI is detected */}
              {(title.toLowerCase().includes('bni') || clientType.toLowerCase().includes('bni')) && (
                <button
                  type="button"
                  onClick={handleApplyBniGallery}
                  className="px-3.5 py-2 rounded-lg bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500 border border-blue-400 text-white text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
                  title="Terapkan foto resmi arsitektur & interior banking hall Bank BNI"
                >
                  <Building2 className="w-4 h-4 text-blue-200" />
                  <span>Pasang Galeri Foto Resmi Bank BNI</span>
                </button>
              )}
            </div>

            {/* PANDUAN PENJELASAN PERBEDAAN FOTO (RAPIHKAN & JELAS) */}
            <div className="p-4 rounded-xl bg-[#151515] border border-neutral-800 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#F5D76E]">
                <HelpCircle className="w-4 h-4 text-[#D4AF37]" />
                <span>Penjelasan Perbedaan Foto (Rapi & Mudah Dipahami):</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[11px] text-neutral-300">
                <div className="p-3 rounded-lg bg-[#191919] border border-[#D4AF37]/30 space-y-1.5">
                  <div className="font-bold text-[#F5D76E] flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 fill-[#D4AF37] text-[#D4AF37]" />
                    <span>Foto Sampul (Kanan Sebelumnya)</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Foto wajah tampak depan utama. Tampil di kartu katalog depan website dan otomatis menjadi <strong>Slide #1</strong>.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#191919] border border-neutral-800 space-y-1.5">
                  <div className="font-bold text-neutral-100 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Galeri Slide (Kiri Sebelumnya)</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Foto-foto sudut lain <strong>khusus untuk proyek ini</strong> (tampak samping, interior, banking hall, lobi). Inilah urutan foto yang digeser pengunjung saat menekan tombol panah (← / →).
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#191919] border border-neutral-800 space-y-1.5">
                  <div className="font-bold text-amber-300 flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                    <span>Solusi Mengapa Muncul Rumah Lain</span>
                  </div>
                  <p className="text-neutral-400 leading-relaxed">
                    Jika Anda hanya memasukkan foto sampul baru, di galeri slide sebelumnya masih tersisa foto rumah bawaan template. Cukup klik tombol merah <strong>"Bersihkan Foto Rumah Lain"</strong> di bawah!
                  </p>
                </div>
              </div>
            </div>

            {/* BAGIAN 1: FOTO SAMPUL UTAMA */}
            <div className="p-4 rounded-xl bg-[#161616] border border-[#D4AF37]/40 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-2">
                    <Star className="w-4 h-4 fill-[#D4AF37] text-[#D4AF37]" />
                    <span>Bagian 1: Foto Sampul Utama & Slide #1</span>
                  </h4>
                  <p className="text-[11px] text-neutral-400">
                    Foto ini menjadi cover utama kartu portofolio dan otomatis menjadi foto pertama dalam slider.
                  </p>
                </div>

                {coverImage && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-800 text-emerald-400 font-bold">
                    ✓ Sampul Terpasang
                  </span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="relative aspect-[16/9] sm:aspect-[4/3] rounded-lg overflow-hidden border border-[#D4AF37]/50 bg-neutral-900 shadow-md">
                  {coverImage ? (
                    <SafeImage
                      src={coverImage}
                      alt="Sampul Utama"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-neutral-500 text-[11px] p-4 text-center">
                      <ImageIcon className="w-6 h-6 mb-1 text-neutral-600" />
                      <span>Belum ada foto sampul</span>
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-[#D4AF37] text-[#F5D76E] text-[10px] font-bold">
                    Slide #1 (Sampul Utama)
                  </div>
                </div>

                <div className="sm:col-span-2 space-y-3">
                  <label className="block w-full py-2.5 px-4 bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#D4AF37]/40 text-[#F5D76E] rounded-lg cursor-pointer text-center font-bold text-xs transition-all shadow-md">
                    <div className="flex items-center justify-center gap-2">
                      <Upload className="w-4 h-4" />
                      <span>Unggah Foto Sampul Baru ke Cloudinary</span>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'cover')}
                      className="hidden"
                    />
                  </label>

                  <div className="space-y-1">
                    <label className="block text-[11px] text-neutral-400">
                      Atau tempel URL gambar Cloudinary yang sudah ada:
                    </label>
                    <input
                      type="text"
                      placeholder="https://res.cloudinary.com/... atau path gambar"
                      value={coverImage}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (isBlockedImageDataUrl(val)) {
                          notify('Data Base64 tidak diperbolehkan. Gunakan unggahan Cloudinary atau URL HTTPS.', 'error');
                          return;
                        }
                        const clean = optimizeCloudinaryUrl(val);
                        setCoverImage(val.trim() ? clean || val : '');
                        if (clean) {
                          setGalleryImages((prev) => [clean, ...prev.filter((i) => i !== clean)]);
                        }
                      }}
                      className="w-full px-3 py-2 bg-[#121212] border border-neutral-700 rounded text-neutral-200 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* BAGIAN 2: GALERI SLIDE FOTO PROYEK INI */}
            <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-100 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#D4AF37]" />
                    <span>Bagian 2: Galeri Slide Proyek Ini ({galleryImages.length} Foto Siap Di-Slide)</span>
                  </h4>
                  <p className="text-[11px] text-neutral-400">
                    Semua foto di bawah ini adalah foto khusus untuk proyek ini. Urutan foto ini yang akan digeser oleh pengunjung di website.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={handlePurgeVillaPhotos}
                    className="px-3 py-1.5 rounded bg-amber-950/70 hover:bg-amber-900 border border-amber-800 text-amber-200 text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                    title="Hapus foto template rumah lain yang tidak sengaja terbawa"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Bersihkan Foto Rumah Lain</span>
                  </button>

                  {galleryImages.length > 1 && (
                    <button
                      type="button"
                      onClick={handleKeepOnlyCover}
                      className="px-3 py-1.5 rounded bg-red-950/70 hover:bg-red-900 border border-red-800 text-red-300 text-[11px] font-semibold flex items-center gap-1.5 transition-colors"
                      title="Hapus foto bawaan/lainnya agar hanya foto utama ini saja yang tersisa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Sisakan Foto Ini Saja</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Upload Multi Files & URL */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <label className="w-full sm:w-auto px-4 py-2.5 bg-[#202020] hover:bg-[#282828] border border-[#D4AF37]/50 text-[#F5D76E] rounded-lg cursor-pointer flex items-center justify-center gap-2 text-xs font-bold transition-all shadow-md shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>+ Tambah Foto Galeri (Bisa Pilih Banyak)</span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, 'gallery')}
                    className="hidden"
                  />
                </label>

                <div className="flex items-center gap-2 w-full sm:flex-1">
                  <input
                    type="text"
                    placeholder="Masukkan URL foto tambahan khusus proyek ini..."
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    className="flex-1 px-3 py-2 bg-[#121212] border border-neutral-700 rounded text-neutral-200 text-xs focus:outline-none focus:border-[#D4AF37]"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryUrl}
                    disabled={!newGalleryUrl.trim()}
                    className="px-4 py-2 bg-[#D4AF37] hover:brightness-110 disabled:opacity-40 text-black font-bold rounded text-xs shrink-0"
                  >
                    + Tambahkan
                  </button>
                </div>
              </div>

              {/* Visual Grid of Slides with Ordering & Action Controls */}
              {galleryImages.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                  {galleryImages.map((img, idx) => {
                    const isCover = coverImage === img;
                    const isFirst = idx === 0;
                    const isLast = idx === galleryImages.length - 1;

                    return (
                      <div
                        key={idx}
                        className={`relative group aspect-[4/3] rounded-lg overflow-hidden border bg-neutral-900 transition-all shadow ${
                          isCover ? 'border-[#F5D76E] ring-2 ring-[#D4AF37]/50' : 'border-neutral-800'
                        }`}
                      >
                        <SafeImage
                          src={img}
                          alt={`Slide ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />

                        {/* Slide Number Badge */}
                        <div className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded bg-black/85 border border-neutral-700 text-[10px] text-neutral-200 font-mono flex items-center gap-1 shadow">
                          <span>Slide #{idx + 1}</span>
                          {isCover && <span className="text-[#F5D76E] font-bold">★ Sampul</span>}
                        </div>

                        {/* Overlay Controls */}
                        <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                          <div className="flex items-center justify-between">
                            {/* Slide ordering arrows */}
                            <div className="flex items-center gap-1">
                              {!isFirst && (
                                <button
                                  type="button"
                                  onClick={() => handleMoveSlide(idx, idx - 1)}
                                  className="p-1 rounded bg-neutral-800 hover:bg-[#D4AF37] hover:text-black text-neutral-200 text-[10px]"
                                  title="Geser slide ke kiri (nomor lebih awal)"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                              )}
                              {!isLast && (
                                <button
                                  type="button"
                                  onClick={() => handleMoveSlide(idx, idx + 1)}
                                  className="p-1 rounded bg-neutral-800 hover:bg-[#D4AF37] hover:text-black text-neutral-200 text-[10px]"
                                  title="Geser slide ke kanan (nomor berikutnya)"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            {/* Delete button */}
                            <button
                              type="button"
                              onClick={() => handleRemoveGalleryImage(idx)}
                              className="p-1 rounded bg-red-950/80 hover:bg-red-600 text-red-300 hover:text-white text-[10px] transition-colors"
                              title="Hapus foto dari galeri proyek ini"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {!isCover && (
                            <button
                              type="button"
                              onClick={() => handleSetCover(img)}
                              className="w-full py-1.5 rounded bg-[#D4AF37] text-black font-bold text-[10px] hover:brightness-110 flex items-center justify-center gap-1 shadow"
                            >
                              <Star className="w-3 h-3 fill-black text-black" />
                              <span>Jadikan Sampul</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 rounded-lg bg-[#141414] border border-dashed border-neutral-800 text-center text-neutral-500 text-xs">
                  Belum ada foto galeri tambahan. Unggah foto-foto khusus proyek ini menggunakan tombol di atas.
                </div>
              )}
            </div>

            {/* LIVE PREVIEW SLIDER (TEST SLIDE LANGSUNG SEBELUM SIMPAN) */}
            <div className="p-4 rounded-xl bg-[#141414] border border-[#D4AF37]/35 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#F5D76E]">
                  <Eye className="w-4 h-4 text-[#D4AF37]" />
                  <span>Pratinjau Live Slider (Uji Geser Foto Proyek Ini):</span>
                </div>
                <span className="text-[11px] text-neutral-400">
                  {galleryImages.length} Foto Siap Di-Slide
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Berikut adalah simulasi persis tampilan kartu portofolio di website. Coba klik panah kiri / kanan untuk memastikan seluruh foto sudah sesuai dan tidak ada rumah lain!
              </p>

              <div className="max-w-md mx-auto rounded-xl overflow-hidden border border-neutral-800 shadow-2xl">
                <ProjectCardImageSlider
                  images={galleryImages.length > 0 ? galleryImages : (coverImage ? [coverImage] : [])}
                  title={title || 'Judul Proyek'}
                  category={category}
                  status={status}
                  aspectRatioClass="aspect-[16/9]"
                />
              </div>
            </div>

            {/* BAGIAN 3: DOKUMENTASI SEBELUM & SESUDAH (OPSIONAL) */}
            <div className="p-4 rounded-xl bg-[#161616] border border-neutral-800 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-300 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-neutral-400" />
                  <span>Bagian 3: Dokumentasi Sebelum & Sesudah Renovasi (Opsional)</span>
                </h4>
                <p className="text-[11px] text-neutral-400">
                  Hanya diisi jika proyek ini merupakan renovasi / transformasi bangunan lama ke bangunan baru.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Before */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
                    <span>01. Foto Sebelum</span>
                    {beforeImage && (
                      <button
                        type="button"
                        onClick={() => setBeforeImage('')}
                        className="text-red-400 hover:text-red-300 text-[10px] flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <div className="aspect-[4/3] rounded bg-neutral-900 border border-neutral-800 overflow-hidden relative">
                    {beforeImage ? (
                      <SafeImage
                        src={beforeImage}
                        alt="Sebelum"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-neutral-600 text-[11px]">
                        Belum ada foto
                      </div>
                    )}
                  </div>
                  <label className="block text-center py-1.5 bg-[#1C1C1C] border border-neutral-700 hover:border-[#D4AF37] rounded text-[11px] text-[#F5D76E] cursor-pointer">
                    <span>Unggah File ke Cloudinary</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'before')}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Atau tempel URL Cloudinary..."
                    value={beforeImage}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isBlockedImageDataUrl(val)) {
                        notify('Data Base64 tidak diperbolehkan. Gunakan URL Cloudinary.', 'error');
                        return;
                      }
                      setBeforeImage(val.trim() ? optimizeCloudinaryUrl(val) || val : '');
                    }}
                    className="w-full px-2.5 py-1.5 bg-[#121212] border border-neutral-700 rounded text-neutral-200 text-[11px] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
                    <span>02. Foto Pengerjaan</span>
                    {progressImage && (
                      <button
                        type="button"
                        onClick={() => setProgressImage('')}
                        className="text-red-400 hover:text-red-300 text-[10px] flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <div className="aspect-[4/3] rounded bg-neutral-900 border border-neutral-800 overflow-hidden relative">
                    {progressImage ? (
                      <SafeImage
                        src={progressImage}
                        alt="Progres"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-neutral-600 text-[11px]">
                        Belum ada foto
                      </div>
                    )}
                  </div>
                  <label className="block text-center py-1.5 bg-[#1C1C1C] border border-neutral-700 hover:border-[#D4AF37] rounded text-[11px] text-[#F5D76E] cursor-pointer">
                    <span>Unggah File ke Cloudinary</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'progress')}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Atau tempel URL Cloudinary..."
                    value={progressImage}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isBlockedImageDataUrl(val)) {
                        notify('Data Base64 tidak diperbolehkan. Gunakan URL Cloudinary.', 'error');
                        return;
                      }
                      setProgressImage(val.trim() ? optimizeCloudinaryUrl(val) || val : '');
                    }}
                    className="w-full px-2.5 py-1.5 bg-[#121212] border border-neutral-700 rounded text-neutral-200 text-[11px] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                {/* After */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-neutral-300">
                    <span>03. Foto Selesai</span>
                    {afterImage && (
                      <button
                        type="button"
                        onClick={() => setAfterImage('')}
                        className="text-red-400 hover:text-red-300 text-[10px] flex items-center gap-0.5"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                  <div className="aspect-[4/3] rounded bg-neutral-900 border border-neutral-800 overflow-hidden relative">
                    {afterImage ? (
                      <SafeImage
                        src={afterImage}
                        alt="Selesai"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="h-full flex items-center justify-center text-neutral-600 text-[11px]">
                        Belum ada foto
                      </div>
                    )}
                  </div>
                  <label className="block text-center py-1.5 bg-[#1C1C1C] border border-neutral-700 hover:border-[#D4AF37] rounded text-[11px] text-[#F5D76E] cursor-pointer">
                    <span>Unggah File ke Cloudinary</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'after')}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    placeholder="Atau tempel URL Cloudinary..."
                    value={afterImage}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (isBlockedImageDataUrl(val)) {
                        notify('Data Base64 tidak diperbolehkan. Gunakan URL Cloudinary.', 'error');
                        return;
                      }
                      setAfterImage(val.trim() ? optimizeCloudinaryUrl(val) || val : '');
                    }}
                    className="w-full px-2.5 py-1.5 bg-[#121212] border border-neutral-700 rounded text-neutral-200 text-[11px] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Status & Live Preview Sidebar (1 col) */}
        <div className="space-y-6">
          {/* Status & Visibility Card */}
          <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-4">
            <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider">
              Status Publikasi
            </h3>

            <div className="space-y-3">
              <label className="flex items-center gap-3 p-3 rounded bg-[#161616] border border-neutral-800 cursor-pointer hover:border-neutral-700 transition-colors">
                <input
                  type="radio"
                  name="pubStatus"
                  value="Published"
                  checked={publishedStatus === 'Published'}
                  onChange={() => setPublishedStatus('Published')}
                  className="accent-[#D4AF37]"
                />
                <div>
                  <div className="font-semibold text-emerald-400">Published (Terbit)</div>
                  <div className="text-[11px] text-neutral-400">
                    Dapat dilihat oleh semua pengunjung website publik.
                  </div>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 rounded bg-[#161616] border border-neutral-800 cursor-pointer hover:border-neutral-700 transition-colors">
                <input
                  type="radio"
                  name="pubStatus"
                  value="Draft"
                  checked={publishedStatus === 'Draft'}
                  onChange={() => setPublishedStatus('Draft')}
                  className="accent-[#D4AF37]"
                />
                <div>
                  <div className="font-semibold text-neutral-300">Draft (Arsip Internal)</div>
                  <div className="text-[11px] text-neutral-400">
                    Hanya dapat dilihat oleh admin dashboard.
                  </div>
                </div>
              </label>
            </div>
          </div>

          {/* Live Card Preview: Showing how it appears to website visitors */}
          <div className="bg-[#101010] p-6 rounded-xl border border-[#D4AF37]/30 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F5D76E] uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-[#D4AF37]" />
                <span>Pratinjau Kartu Portofolio</span>
              </h3>
              <span className="text-[10px] text-neutral-400">Tampilan Publik</span>
            </div>

            <div className="rounded-lg overflow-hidden bg-[#141414] border border-neutral-800 shadow-xl">
              <div className="relative aspect-[4/3] w-full bg-neutral-900">
                {coverImage ? (
                  <SafeImage
                    src={coverImage}
                    alt="Pratinjau Sampul"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-600 text-xs">
                    Belum ada foto sampul
                  </div>
                )}
                <div className="absolute top-2.5 left-2.5 text-[10px] font-bold px-2 py-0.5 bg-black/85 border border-[#D4AF37]/50 text-[#F5D76E] rounded">
                  {category}
                </div>
                <div className="absolute bottom-2.5 left-2.5 text-[10px] font-mono px-2 py-0.5 bg-black/80 rounded border border-neutral-800 text-neutral-300">
                  {galleryImages.length} Foto Siap Slide
                </div>
              </div>
              <div className="p-4 space-y-1.5">
                <div className="text-sm font-bold text-neutral-100 line-clamp-1">
                  {title || 'Nama Proyek Bangunan'}
                </div>
                <div className="text-[11px] text-neutral-400">
                  {location || 'Lokasi'} · Tahun {year}
                </div>
              </div>
            </div>
          </div>

          {/* Submit & Cancel Buttons */}
          <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-3">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-3.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Menyimpan...' : 'Simpan Proyek & Galeri'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-lg text-xs font-semibold text-neutral-400 hover:text-white bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 transition-colors"
            >
              Batalkan
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
