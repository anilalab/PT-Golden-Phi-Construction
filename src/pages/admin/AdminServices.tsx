import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { ServiceItem, PublicationStatus } from '../../types/database';
import { SafeImage } from '../../components/SafeImage';
import {
  uploadCompressedImage,
  validateImageUrlInput,
  isBlockedImageDataUrl,
  optimizeCloudinaryUrl,
} from '../../utils/imageUploadService';
import { Plus, Edit2, Trash2, Upload, X } from 'lucide-react';

export const AdminServices: React.FC = () => {
  const { services, addService, updateService, deleteService, notify } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [categoryCode, setCategoryCode] = useState('Building');
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [features, setFeatures] = useState<string[]>(['']);
  const [iconName, setIconName] = useState('Building2');
  const [imageUrl, setImageUrl] = useState('/images/hero_luxury_modern_mansion_1791637147192.jpg');
  const [publishedStatus, setPublishedStatus] = useState<PublicationStatus>('Published');
  const [uploadingImage, setUploadingImage] = useState(false);

  const handleOpenNew = () => {
    setEditingId(null);
    setTitle('');
    setCategoryCode('Building');
    setShortDesc('');
    setFullDesc('');
    setFeatures(['Standar Mutu SNI & Pengawasan Insinyur', 'Garansi Pemeliharaan']);
    setIconName('Building2');
    setImageUrl('/images/hero_luxury_modern_mansion_1791637147192.jpg');
    setPublishedStatus('Published');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (s: ServiceItem) => {
    setEditingId(s.id);
    setTitle(s.title);
    setCategoryCode(s.category_code);
    setShortDesc(s.short_desc);
    setFullDesc(s.full_desc);
    setFeatures(s.features || ['']);
    setIconName(s.icon_name);
    setImageUrl(s.image_url);
    setPublishedStatus(s.published_status);
    setIsModalOpen(true);
  };

  const handleServiceImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const { url } = await uploadCompressedImage(file, {
        maxWidth: 1600,
        maxHeight: 1200,
        quality: 0.84,
      });
      if (url) {
        setImageUrl(url);
        notify('Foto layanan berhasil diunggah ke Cloudinary!', 'success');
      }
    } catch (err: any) {
      notify(err?.message || 'Gagal mengunggah gambar layanan ke Cloudinary.', 'error');
    } finally {
      setUploadingImage(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const validation = validateImageUrlInput(imageUrl);
    if (!validation.valid) {
      notify(validation.error || 'URL gambar layanan tidak valid.', 'error');
      return;
    }

    const cleanFeatures = features.filter((f) => f.trim().length > 0);
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

    if (editingId) {
      await updateService(editingId, {
        title,
        slug,
        category_code: categoryCode,
        short_desc: shortDesc,
        full_desc: fullDesc,
        features: cleanFeatures,
        icon_name: iconName,
        image_url: validation.normalized,
        published_status: publishedStatus,
      });
    } else {
      await addService({
        title,
        slug,
        category_code: categoryCode,
        short_desc: shortDesc,
        full_desc: fullDesc,
        features: cleanFeatures,
        icon_name: iconName,
        image_url: validation.normalized,
        published_status: publishedStatus,
        order_num: services.length + 1,
      });
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div>
          <h1 className="text-2xl font-bold font-serif-luxury text-neutral-100">
            Pengelolaan Layanan Konstruksi
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Kelola spesialisasi bidang rancang bangun, interior, renovasi, dan utilitas MEP.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Layanan Baru</span>
        </button>
      </div>

      {/* Services List Table */}
      <div className="bg-[#101010] border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#161616] text-neutral-400 border-b border-neutral-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Gambar</th>
                <th className="px-5 py-3.5">Nama Layanan</th>
                <th className="px-5 py-3.5">Kategori / Kode</th>
                <th className="px-5 py-3.5">Fitur Unggulan</th>
                <th className="px-5 py-3.5">Publikasi</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              {services.map((s) => (
                <tr key={s.id} className="hover:bg-[#151515] transition-colors">
                  <td className="px-5 py-3.5">
                    <SafeImage
                      src={s.image_url}
                      alt={s.title}
                      className="w-12 h-9 object-cover rounded border border-neutral-800"
                    />
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-neutral-100">{s.title}</td>
                  <td className="px-5 py-3.5 font-mono text-[#D4AF37]">{s.category_code}</td>
                  <td className="px-5 py-3.5 text-neutral-400">{s.features?.length || 0} poin</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-semibold ${
                        s.published_status === 'Published'
                          ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {s.published_status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(s)}
                        className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#F5D76E]"
                        title="Edit Layanan"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => deleteService(s.id)}
                        className="p-1.5 rounded hover:bg-red-950/60 text-neutral-400 hover:text-red-400"
                        title="Hapus Layanan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Service */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121212] border border-[#D4AF37]/50 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
                {editingId ? 'Edit Layanan Konstruksi' : 'Tambah Layanan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block text-neutral-300 font-medium mb-1">Nama Layanan *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Desain Interior & Bespoke Furniture"
                  className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Kode / Kategori</label>
                  <input
                    type="text"
                    required
                    value={categoryCode}
                    onChange={(e) => setCategoryCode(e.target.value)}
                    placeholder="Interior Specialist"
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">Ikon Tampilan</label>
                  <select
                    value={iconName}
                    onChange={(e) => setIconName(e.target.value)}
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none"
                  >
                    <option value="Building2">Gedung / Rumah (Building2)</option>
                    <option value="Home">Palu / Interior (Hammer)</option>
                    <option value="Compass">Kompas / Fasad (Compass)</option>
                    <option value="Zap">Listrik / MEP (Zap)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Ringkasan 1 kalimat..."
                  className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">Deskripsi Lengkap</label>
                <textarea
                  rows={3}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="Rincian prosedur teknis dan spesifikasi..."
                  className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Poin Keunggulan (Pisahkan dengan koma)
                </label>
                <input
                  type="text"
                  value={features.join(', ')}
                  onChange={(e) =>
                    setFeatures(e.target.value.split(',').map((s) => s.trim()))
                  }
                  placeholder="Standar SNI, Garansi Bocor, Pengawasan Berkala"
                  className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Foto Layanan (Unggah ke Cloudinary atau Tempel URL)
                </label>
                <div className="flex items-center gap-3">
                  <SafeImage
                    src={imageUrl}
                    alt="Pratinjau Layanan"
                    className="w-16 h-12 object-cover rounded border border-neutral-700 shrink-0"
                  />
                  <div className="flex-1 space-y-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] border border-[#D4AF37]/40 text-[#F5D76E] rounded cursor-pointer text-[11px] font-semibold">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Mengunggah...' : 'Unggah File ke Cloudinary'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingImage}
                        onChange={handleServiceImageUpload}
                        className="hidden"
                      />
                    </label>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (isBlockedImageDataUrl(val)) {
                          notify('Data Base64 tidak diperbolehkan. Gunakan URL Cloudinary.', 'error');
                          return;
                        }
                        setImageUrl(val.trim() ? optimizeCloudinaryUrl(val) || val : '');
                      }}
                      placeholder="https://res.cloudinary.com/..."
                      className="w-full px-3 py-1.5 bg-[#181818] border border-neutral-800 rounded text-neutral-100 text-[11px] focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={uploadingImage}
                  className="px-5 py-2 rounded text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 disabled:opacity-50"
                >
                  {uploadingImage ? 'Mengunggah...' : 'Simpan Layanan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
