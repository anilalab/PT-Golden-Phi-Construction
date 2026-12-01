import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import {
  Save,
  Building,
  CheckCircle2,
  FileCheck,
  MapPin,
  Mail,
  Phone,
  MessageSquare,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export const AdminCompanyProfile: React.FC = () => {
  const { companyProfile, updateCompanyProfile, resetToInitialData, notify } = useData();

  const [name, setName] = useState(companyProfile.name);
  const [tagline, setTagline] = useState(companyProfile.tagline);
  const [establishedYear, setEstablishedYear] = useState(companyProfile.established_year);
  const [shortDesc, setShortDesc] = useState(companyProfile.short_desc);
  const [history, setHistory] = useState(companyProfile.history);
  const [vision, setVision] = useState(companyProfile.vision);
  const [missionText, setMissionText] = useState(companyProfile.mission.join('\n'));

  // Contacts
  const [address, setAddress] = useState(companyProfile.address);
  const [email, setEmail] = useState(companyProfile.email);
  const [phone, setPhone] = useState(companyProfile.phone);
  const [whatsapp, setWhatsapp] = useState(companyProfile.whatsapp);
  const [footerCopyright, setFooterCopyright] = useState(companyProfile.footer_copyright);

  // Legalities
  const [aktaPendirian, setAktaPendirian] = useState(companyProfile.legalities.akta_pendirian);
  const [pengesahanMenkumham, setPengesahanMenkumham] = useState(companyProfile.legalities.pengesahan_menkumham);
  const [skTerdaftar, setSkTerdaftar] = useState(companyProfile.legalities.surat_keterangan_terdaftar);
  const [skPkp, setSkPkp] = useState(companyProfile.legalities.sk_pkp);
  const [npwp, setNpwp] = useState(companyProfile.legalities.npwp);
  const [nib, setNib] = useState(companyProfile.legalities.nib);

  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const missionArray = missionText
        .split('\n')
        .map((m) => m.trim())
        .filter((m) => m.length > 0);

      await updateCompanyProfile({
        name,
        tagline,
        established_year: Number(establishedYear) || 2011,
        short_desc: shortDesc,
        history,
        vision,
        mission: missionArray,
        address,
        email,
        phone,
        whatsapp,
        footer_copyright: footerCopyright,
        legalities: {
          akta_pendirian: aktaPendirian,
          pengesahan_menkumham: pengesahanMenkumham,
          surat_keterangan_terdaftar: skTerdaftar,
          sk_pkp: skPkp,
          npwp,
          nib,
        },
      });
    } catch (err) {
      notify('Gagal menyimpan profil perusahaan.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-900">
        <div>
          <h1 className="text-2xl font-bold font-serif-luxury text-neutral-100">
            Pengaturan Profil & Legalitas Perusahaan
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Data ini langsung terhubung ke database dan diperbarui pada seluruh halaman publik tanpa perlu deploy ulang.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetToInitialData}
            className="px-3.5 py-2 rounded text-xs bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white flex items-center gap-1.5"
            title="Reset ke standar dokumen asli GPC"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset Default GPC</span>
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-md disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8 text-xs">
        {/* Section 1: Identitas Pokok & Tagline */}
        <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-4">
          <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
            <Building className="w-4 h-4 text-[#D4AF37]" />
            <span>Identitas Pokok Perusahaan</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Nama Resmi Badan Usaha *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 font-bold focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Tagline Perusahaan *
              </label>
              <input
                type="text"
                required
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-300 font-medium mb-1">
              Deskripsi Singkat (Hero & Footer)
            </label>
            <textarea
              rows={2}
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-neutral-300 font-medium mb-1">
              About PT Golden Phi Construction (Halaman Tentang Kami)
            </label>
            <textarea
              rows={4}
              value={history}
              onChange={(e) => setHistory(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* Section 2: Visi & Misi */}
        <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-4">
          <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            <span>Visi & Misi Perusahaan</span>
          </h3>

          <div>
            <label className="block text-neutral-300 font-medium mb-1">Visi Perusahaan</label>
            <textarea
              rows={2}
              value={vision}
              onChange={(e) => setVision(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div>
            <label className="block text-neutral-300 font-medium mb-1">
              Misi Perusahaan (1 baris per poin misi)
            </label>
            <textarea
              rows={4}
              value={missionText}
              onChange={(e) => setMissionText(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono text-[11px] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
        </div>

        {/* Section 3: LEGALITAS & DAFTAR PERSEROAN (Verified GPC Documents) */}
        <div className="bg-[#101010] p-6 rounded-xl border border-[#D4AF37]/35 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F5D76E] uppercase tracking-wider flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-[#D4AF37]" />
              <span>Dokumen Legalitas & Nomor Induk (Sesuai Referensi Resmi)</span>
            </h3>
            <span className="text-[10px] text-emerald-400 font-mono">Terverifikasi</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Akta Pendirian
              </label>
              <input
                type="text"
                value={aktaPendirian}
                onChange={(e) => setAktaPendirian(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Pengesahan Kemenkumham
              </label>
              <input
                type="text"
                value={pengesahanMenkumham}
                onChange={(e) => setPengesahanMenkumham(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Surat Keterangan Terdaftar (SKT)
              </label>
              <input
                type="text"
                value={skTerdaftar}
                onChange={(e) => setSkTerdaftar(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Surat Pengukuhan Kena Pajak (SPPKP)
              </label>
              <input
                type="text"
                value={skPkp}
                onChange={(e) => setSkPkp(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                NPWP Perusahaan
              </label>
              <input
                type="text"
                value={npwp}
                onChange={(e) => setNpwp(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-[#F5D76E] font-mono font-bold focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Nomor Induk Berusaha (NIB)
              </label>
              <input
                type="text"
                value={nib}
                onChange={(e) => setNib(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-[#F5D76E] font-mono font-bold focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Kontak & Alamat Kantor */}
        <div className="bg-[#101010] p-6 rounded-xl border border-neutral-800 space-y-4">
          <h3 className="text-sm font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#D4AF37]" />
            <span>Kontak Resmi & Alamat Kantor</span>
          </h3>

          <div>
            <label className="block text-neutral-300 font-medium mb-1">Alamat Kantor Lengkap</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-neutral-300 font-medium mb-1">Email Perusahaan</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">Nomor Telepon</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                WhatsApp API (Format: 62812...)
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-100 font-mono focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-300 font-medium mb-1">
              Teks Copyright Footer
            </label>
            <input
              type="text"
              value={footerCopyright}
              onChange={(e) => setFooterCopyright(e.target.value)}
              className="w-full px-3.5 py-2 bg-[#181818] border border-neutral-800 rounded text-neutral-300 text-xs focus:outline-none"
            />
          </div>
        </div>

        {/* Bottom Save Trigger */}
        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-lg disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Menyimpan...' : 'Simpan Seluruh Pengaturan Profil'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
