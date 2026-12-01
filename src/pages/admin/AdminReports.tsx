import React, { useState, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { Report, PublicationStatus, ReportCategory } from '../../types/database';
import { uploadCompressedImage } from '../../utils/imageUploadService';
import {
  Plus,
  Edit2,
  Trash2,
  FileText,
  Calendar,
  Upload,
  CheckCircle2,
  X,
  Filter,
  BarChart3,
  TrendingUp,
  Image as ImageIcon,
  Download,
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

export const AdminReports: React.FC = () => {
  const { reports, addReport, updateReport, deleteReport, projects, notify } = useData();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);

  // Filters for monthly viewing
  const [selectedFilterMonth, setSelectedFilterMonth] = useState<string>('all');
  const [selectedFilterYear, setSelectedFilterYear] = useState<string>('all');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState<string>('all');

  // Form states
  const [title, setTitle] = useState('');
  const [month, setMonth] = useState<number>(new Date().getMonth() + 1);
  const [year, setYear] = useState<number>(2026);
  const [category, setCategory] = useState<ReportCategory>('Laporan Progres Bulanan');
  const [projectId, setProjectId] = useState<string>(projects[0]?.id || '');
  const [progressPercentage, setProgressPercentage] = useState<number>(85);
  const [plannedPercentage, setPlannedPercentage] = useState<number>(80);
  const [description, setDescription] = useState('');
  const [publishedDate, setPublishedDate] = useState(new Date().toISOString().split('T')[0]);
  const [publishedStatus, setPublishedStatus] = useState<PublicationStatus>('Published');
  const [docName, setDocName] = useState('GPC-Laporan-Bulanan.pdf');
  const [docUrl, setDocUrl] = useState('#');
  const [images, setImages] = useState<string[]>([]);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleAddImageUrl = () => {
    if (newImageUrl.trim()) {
      setImages((prev) => [...prev, newImageUrl.trim()]);
      setNewImageUrl('');
    }
  };

  // Available Years for filter
  const availableYears = useMemo(() => {
    const yrs = reports.map((r) => r.year || 2026);
    return Array.from(new Set(yrs)).sort((a, b) => b - a);
  }, [reports]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    return reports.filter((r) => {
      const matchMonth =
        selectedFilterMonth === 'all' || r.month?.toString() === selectedFilterMonth;
      const matchYear =
        selectedFilterYear === 'all' || r.year?.toString() === selectedFilterYear;
      const matchCat =
        selectedFilterCategory === 'all' || r.category === selectedFilterCategory;
      return matchMonth && matchYear && matchCat;
    });
  }, [reports, selectedFilterMonth, selectedFilterYear, selectedFilterCategory]);

  const handleOpenNew = () => {
    setEditingReportId(null);
    const currMonth = new Date().getMonth() + 1;
    const currYear = 2026;
    setMonth(currMonth);
    setYear(currYear);
    setTitle(`Laporan Bulanan ${MONTH_NAMES[currMonth - 1]} ${currYear}`);
    setCategory('Laporan Progres Bulanan');
    setProjectId(projects[0]?.id || '');
    setProgressPercentage(85);
    setPlannedPercentage(80);
    setDescription(
      `Evaluasi pengerjaan bulan ${MONTH_NAMES[currMonth - 1]} ${currYear}: Kemajuan pekerjaan fisik struktur, instalasi utilitas, dan mutu material.`
    );
    setPublishedDate(new Date().toISOString().split('T')[0]);
    setPublishedStatus('Published');
    setDocName(`GPC-Laporan-${MONTH_NAMES[currMonth - 1]}-${currYear}.pdf`);
    setDocUrl('#');
    setImages(['/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg']);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: Report) => {
    setEditingReportId(r.id);
    setTitle(r.title);
    setMonth(r.month || 1);
    setYear(r.year || 2026);
    setCategory(r.category || 'Laporan Progres Bulanan');
    setProjectId(r.project_id || projects[0]?.id || '');
    setProgressPercentage(r.progress_percentage ?? 80);
    setPlannedPercentage(r.planned_percentage ?? 80);
    setDescription(r.description);
    setPublishedDate(r.published_date);
    setPublishedStatus(r.published_status);
    setDocName(r.doc_name);
    setDocUrl(r.doc_url);
    setImages(r.images || []);
    setIsModalOpen(true);
  };

  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    let count = 0;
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
            setImages((prev) => (prev.includes(url) ? prev : [...prev, url]));
            count++;
          }
        } catch (err) {
          console.warn('Gagal memproses foto laporan:', file.name, err);
          notify(`Gagal memproses foto "${file.name}".`, 'error');
        }
      }
      if (count > 0) {
        notify(`${count} foto dokumentasi laporan berhasil diunggah!`, 'success');
      }
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const monthName = MONTH_NAMES[month - 1] || 'Januari';
    const periodString = `${monthName} ${year}`;
    const targetProject = projects.find((p) => p.id === projectId);

    const payload = {
      title,
      month,
      month_name: monthName,
      year,
      period: periodString,
      category,
      project_id: projectId || undefined,
      project_name: targetProject?.title || undefined,
      progress_percentage: Number(progressPercentage),
      planned_percentage: Number(plannedPercentage),
      description,
      published_date: publishedDate,
      published_status: publishedStatus,
      doc_name: docName || `GPC-Report-${periodString}.pdf`,
      doc_url: docUrl || '#',
      images,
    };

    if (editingReportId) {
      await updateReport(editingReportId, payload);
    } else {
      await addReport(payload);
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div>
          <div className="text-xs font-mono text-[#D4AF37] uppercase tracking-wider mb-1">
            Periodical Quality & Site Monitoring
          </div>
          <h1 className="text-2xl font-bold font-serif-luxury text-neutral-100">
            Laporan Bulanan & Mutu Konstruksi
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Kelola dokumentasi progres fisik setiap bulan, serah terima BAST, dan foto inspeksi lapangan.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-md shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Buat Laporan Bulanan Baru</span>
        </button>
      </div>

      {/* Monthly Statistics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#111111] border border-[#D4AF37]/30">
          <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
            Total Laporan
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-neutral-100 tabular-nums">
            {reports.length}
          </div>
          <div className="text-[10px] text-[#F5D76E] mt-1">Arsip terdokumentasi</div>
        </div>

        <div className="p-4 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
            Laporan Tahun 2026
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-emerald-400 tabular-nums">
            {reports.filter((r) => r.year === 2026).length}
          </div>
          <div className="text-[10px] text-neutral-500 mt-1">Tahun berjalan</div>
        </div>

        <div className="p-4 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
            Laporan Terpublikasi
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-[#F5D76E] tabular-nums">
            {reports.filter((r) => r.published_status === 'Published').length}
          </div>
          <div className="text-[10px] text-neutral-500 mt-1">Bisa diakses publik</div>
        </div>

        <div className="p-4 rounded-xl bg-[#111111] border border-neutral-800">
          <div className="text-[11px] uppercase tracking-wider text-neutral-400 mb-1">
            Rata-rata Progres
          </div>
          <div className="text-2xl font-bold font-serif-luxury text-neutral-100 tabular-nums">
            {Math.round(
              reports.reduce((acc, r) => acc + (r.progress_percentage || 0), 0) /
                (reports.length || 1)
            )}%
          </div>
          <div className="text-[10px] text-neutral-500 mt-1">Realisasi lapangan</div>
        </div>
      </div>

      {/* Filter Bar (Month, Year, Category) */}
      <div className="bg-[#111111] p-4 rounded-xl border border-neutral-800 flex flex-wrap items-center gap-3 justify-between">
        <div className="flex items-center gap-2 text-xs">
          <Filter className="w-4 h-4 text-[#D4AF37]" />
          <span className="text-neutral-300 font-semibold">Filter Laporan:</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Month Selector */}
          <select
            value={selectedFilterMonth}
            onChange={(e) => setSelectedFilterMonth(e.target.value)}
            className="bg-[#181818] border border-neutral-800 rounded px-3 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">Semua Bulan</option>
            {MONTH_NAMES.map((mName, idx) => (
              <option key={idx + 1} value={(idx + 1).toString()}>
                Bulan {mName}
              </option>
            ))}
          </select>

          {/* Year Selector */}
          <select
            value={selectedFilterYear}
            onChange={(e) => setSelectedFilterYear(e.target.value)}
            className="bg-[#181818] border border-neutral-800 rounded px-3 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">Semua Tahun</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr.toString()}>
                Tahun {yr}
              </option>
            ))}
          </select>

          {/* Category Selector */}
          <select
            value={selectedFilterCategory}
            onChange={(e) => setSelectedFilterCategory(e.target.value)}
            className="bg-[#181818] border border-neutral-800 rounded px-3 py-1.5 text-neutral-200 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="all">Semua Jenis Laporan</option>
            <option value="Laporan Progres Bulanan">Progres Fisik Bulanan</option>
            <option value="Laporan Mutu & QC">Mutu & QC</option>
            <option value="Laporan Opname & BAST">Opname & BAST</option>
            <option value="Laporan K3 & Lapangan">K3 & Keselamatan Kerja</option>
          </select>

          {(selectedFilterMonth !== 'all' ||
            selectedFilterYear !== 'all' ||
            selectedFilterCategory !== 'all') && (
            <button
              onClick={() => {
                setSelectedFilterMonth('all');
                setSelectedFilterYear('all');
                setSelectedFilterCategory('all');
              }}
              className="text-[#D4AF37] hover:underline text-xs ml-2"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Reports Table */}
      <div className="bg-[#101010] border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#161616] text-neutral-400 border-b border-neutral-800 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="px-5 py-3.5">Bulan & Tahun</th>
                <th className="px-5 py-3.5">Judul Laporan</th>
                <th className="px-5 py-3.5">Proyek Terkait</th>
                <th className="px-5 py-3.5">Kategori</th>
                <th className="px-5 py-3.5">Progres Fisik</th>
                <th className="px-5 py-3.5">Foto Dokumentasi</th>
                <th className="px-5 py-3.5">Publikasi</th>
                <th className="px-5 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-900 text-neutral-300">
              {filteredReports.length > 0 ? (
                filteredReports.map((r) => (
                  <tr key={r.id} className="hover:bg-[#151515] transition-colors">
                    <td className="px-5 py-3.5 font-mono text-[#F5D76E] whitespace-nowrap font-bold">
                      {r.month_name || r.period} {r.year ? r.year : ''}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-neutral-100 max-w-xs">
                      <div>{r.title}</div>
                      <div className="text-[10px] text-neutral-500 font-mono">{r.doc_name}</div>
                    </td>
                    <td className="px-5 py-3.5 text-neutral-300">
                      {r.project_name || '-'}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-400">
                      <span className="px-2 py-0.5 rounded bg-[#181818] border border-neutral-800 text-[10px]">
                        {r.category || 'Laporan Bulanan'}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      {r.progress_percentage !== undefined ? (
                        <div className="w-28 space-y-1">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-emerald-400 font-bold">{r.progress_percentage}%</span>
                            <span className="text-neutral-500">Target {r.planned_percentage || 0}%</span>
                          </div>
                          <div className="w-full bg-neutral-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-[#D4AF37] to-emerald-400 h-full rounded-full"
                              style={{ width: `${Math.min(100, r.progress_percentage)}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <span className="text-neutral-500">-</span>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-neutral-400 font-mono text-[11px]">
                      {r.images?.length || 0} foto
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                          r.published_status === 'Published'
                            ? 'bg-emerald-950/70 text-emerald-300 border border-emerald-800'
                            : 'bg-neutral-800 text-neutral-400'
                        }`}
                      >
                        {r.published_status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(r)}
                          className="p-1.5 rounded hover:bg-neutral-800 text-neutral-400 hover:text-[#F5D76E]"
                          title="Edit Laporan"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(r.id)}
                          className="p-1.5 rounded hover:bg-red-950/60 text-neutral-400 hover:text-red-400"
                          title="Hapus Laporan"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-neutral-500">
                    Tidak ada laporan bulanan untuk filter ini.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit Monthly Report */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121212] border border-[#D4AF37]/50 rounded-2xl max-w-2xl w-full p-6 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
              <div>
                <h3 className="text-base font-bold font-serif-luxury text-neutral-100">
                  {editingReportId ? 'Edit Laporan Bulanan' : 'Buat Laporan Bulanan Konstruksi'}
                </h3>
                <p className="text-[11px] text-neutral-400">
                  PT Golden Phi Construction — Pengawasan Progres Lapangan & QC Berkala
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Month Picker */}
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Bulan Laporan *
                  </label>
                  <select
                    value={month}
                    onChange={(e) => {
                      const mVal = Number(e.target.value);
                      setMonth(mVal);
                      if (!editingReportId) {
                        setTitle(`Laporan Bulanan ${MONTH_NAMES[mVal - 1]} ${year}`);
                        setDocName(`GPC-Laporan-${MONTH_NAMES[mVal - 1]}-${year}.pdf`);
                      }
                    }}
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  >
                    {MONTH_NAMES.map((mName, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        Bulan {idx + 1} - {mName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Year Picker */}
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Tahun Laporan *
                  </label>
                  <input
                    type="number"
                    required
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Judul Laporan Bulanan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Laporan Bulanan Progres Maret 2026 - Villa Sentul"
                  className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Proyek Terkait */}
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Proyek Konstruksi Terkait
                  </label>
                  <select
                    value={projectId}
                    onChange={(e) => setProjectId(e.target.value)}
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Kategori Laporan */}
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Kategori Laporan
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ReportCategory)}
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                  >
                    <option value="Laporan Progres Bulanan">Laporan Progres Bulanan</option>
                    <option value="Laporan Mutu & QC">Laporan Mutu & QC</option>
                    <option value="Laporan Opname & BAST">Laporan Opname & BAST</option>
                    <option value="Laporan K3 & Lapangan">Laporan K3 & Lapangan</option>
                  </select>
                </div>
              </div>

              {/* Progress percentages */}
              <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#181818] border border-neutral-800">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Realisasi Lapangan (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={progressPercentage}
                    onChange={(e) => setProgressPercentage(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-[#121212] border border-neutral-700 rounded text-emerald-400 font-bold focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Target Rencana (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={plannedPercentage}
                    onChange={(e) => setPlannedPercentage(Number(e.target.value))}
                    className="w-full px-3 py-1.5 bg-[#121212] border border-neutral-700 rounded text-neutral-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-300 font-medium mb-1">
                  Uraian & Rangkuman Evaluasi Bulanan *
                </label>
                <textarea
                  rows={3}
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Rincian hasil inspeksi, pengujian material beton, progres arsitektural, atau catatan BAST..."
                  className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {/* Foto Dokumentasi Bulanan: Tambah & Hapus Gambar */}
              <div className="space-y-2 border-t border-neutral-800 pt-3">
                <div className="flex items-center justify-between">
                  <label className="text-neutral-300 font-semibold flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                    <span>Foto Dokumentasi Lapangan Bulan Ini</span>
                  </label>
                  <span className="text-[11px] text-[#D4AF37] font-mono">
                    {images.length} Foto Terpilih
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <label className="px-4 py-2 bg-[#1C1C1C] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/20 text-[#F5D76E] rounded cursor-pointer flex items-center justify-center gap-2 shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingPhotos ? 'Mengunggah...' : 'Upload Foto'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      disabled={uploadingPhotos}
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      type="text"
                      placeholder="Atau link URL foto..."
                      value={newImageUrl}
                      onChange={(e) => setNewImageUrl(e.target.value)}
                      className="flex-1 px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-200 text-xs focus:outline-none focus:border-[#D4AF37]"
                    />
                    <button
                      type="button"
                      onClick={handleAddImageUrl}
                      className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded text-xs shrink-0"
                    >
                      Tambah
                    </button>
                  </div>
                </div>

                {/* Thumbnails with delete button */}
                {images.length > 0 && (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-2">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className="relative group aspect-[4/3] rounded overflow-hidden border border-neutral-800 bg-neutral-900"
                      >
                        <img
                          src={img}
                          alt={`Dokumentasi ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(idx)}
                          className="absolute top-1 right-1 p-1 rounded bg-red-600 text-white hover:bg-red-500 shadow"
                          title="Hapus Foto"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* File Attachment & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-neutral-800 pt-3">
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Nama Dokumen PDF
                  </label>
                  <input
                    type="text"
                    value={docName}
                    onChange={(e) => setDocName(e.target.value)}
                    placeholder="GPC-Laporan.pdf"
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label className="block text-neutral-300 font-medium mb-1">
                    Status Publikasi
                  </label>
                  <select
                    value={publishedStatus}
                    onChange={(e) => setPublishedStatus(e.target.value as PublicationStatus)}
                    className="w-full px-3 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none"
                  >
                    <option value="Published">Published (Tampil di Web Publik)</option>
                    <option value="Draft">Draft (Arsip Internal)</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 shadow"
                >
                  Simpan Laporan Bulanan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#141414] border border-red-500/40 rounded-xl max-w-sm w-full p-6 space-y-4">
            <h4 className="text-base font-bold text-neutral-100">Hapus Laporan Bulanan</h4>
            <p className="text-xs text-neutral-300 leading-relaxed">
              Apakah Anda yakin ingin menghapus laporan bulanan ini secara permanen?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded text-xs bg-neutral-800 text-neutral-300 hover:bg-neutral-700"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  deleteReport(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-4 py-2 rounded text-xs font-semibold bg-red-600 text-white hover:bg-red-500"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
