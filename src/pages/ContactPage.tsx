import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import {
  MapPin,
  Mail,
  Phone,
  Send,
  MessageSquare,
  Clock,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';

export const ContactPage: React.FC = () => {
  const { companyProfile, notify } = useData();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [projectType, setProjectType] = useState('Pembangunan rumah');
  const [location, setLocation] = useState('');
  const [budget, setBudget] = useState('Rp 500 Juta - Rp 1 Miliar');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      notify('Harap lengkapi nama dan nomor telepon Anda.', 'error');
      return;
    }

    setSubmitted(true);
    notify('Pesan konsultasi Anda berhasil dikirim ke tim konsultan GPC!', 'success');

    // Auto draft WhatsApp link
    const waText = encodeURIComponent(
      `Halo PT Golden Phi Construction,\nSaya ${name} (${phone}).\nIngin konsultasi proyek: ${projectType}\nLokasi: ${location || '-'}\nEstimasi Budget: ${budget}\nKeterangan: ${message || 'Mohon jadwal survei & diskusi desain.'}`
    );
    window.open(`https://wa.me/${companyProfile.whatsapp}?text=${waText}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto">
          <div className="inline-block px-3 py-1 rounded bg-[#171717] border border-[#D4AF37]/30 text-xs font-semibold text-[#F5D76E] tracking-widest uppercase mb-3">
            Inquiry & Consultation
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-neutral-100 font-serif-luxury">
            Hubungi PT Golden Phi Construction
          </h1>
          <p className="mt-4 text-xs sm:text-sm text-neutral-400 max-w-2xl mx-auto leading-relaxed font-light">
            Diskusikan rencana rancang bangun hunian impian, renovasi, atau interior mewah Anda.
            Tim arsitek dan konsultan kami siap menyambut Anda.
          </p>
        </div>

        {/* Contact Information & Form Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Left Column: Official Contact Info (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="p-8 rounded-2xl bg-[#0F0F0F] border border-[#D4AF37]/25 space-y-6 shadow-xl">
              <h3 className="text-lg font-bold font-serif-luxury text-neutral-100">
                Kantor Pusat & Workshop
              </h3>

              <div className="space-y-4 text-xs text-neutral-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-100 block mb-0.5">Alamat Resmi:</strong>
                    <p className="leading-relaxed text-neutral-400">{companyProfile.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-100 block mb-0.5">Email Perusahaan:</strong>
                    <a
                      href={`mailto:${companyProfile.email}`}
                      className="text-[#F5D76E] hover:underline"
                    >
                      {companyProfile.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-100 block mb-0.5">Telepon Kantor:</strong>
                    <p className="text-neutral-300">{companyProfile.phone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-[#D4AF37] shrink-0 mt-0.5" />
                  <div>
                    <strong className="text-neutral-100 block mb-0.5">Jam Operasional:</strong>
                    <p className="text-neutral-400">Senin – Sabtu: 08.00 – 17.00 WIB</p>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Channel */}
              <div className="pt-4 border-t border-neutral-800">
                <a
                  href={`https://wa.me/${companyProfile.whatsapp}?text=Halo%20PT%20Golden%20Phi%20Construction,%20saya%20ingin%20konsultasi%20rancang%20bangun.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all shadow-md"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Chat WhatsApp Resmi</span>
                </a>
              </div>
            </div>

            {/* Legal Assurance Card */}
            <div className="p-6 rounded-xl bg-[#111111] border border-neutral-800 space-y-2 text-xs">
              <div className="flex items-center gap-2 text-[#F5D76E] font-semibold">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>Jaminan Transparansi Kontrak</span>
              </div>
              <p className="text-neutral-400 leading-relaxed text-[11px]">
                Seluruh proyek PT Golden Phi Construction dilindungi oleh Surat Perjanjian Kerja (SPK)
                berkekuatan hukum, masa garansi pemeliharaan, serta transparansi spesifikasi material SNI.
              </p>
            </div>
          </div>

          {/* Right Column: Interactive Consultation Form (3 cols) */}
          <div className="lg:col-span-3">
            <div className="p-8 sm:p-10 rounded-2xl bg-[#101010] border border-[#D4AF37]/30 shadow-2xl">
              <h3 className="text-xl font-bold font-serif-luxury text-neutral-100 mb-2">
                Formulir Konsultasi Proyek
              </h3>
              <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
                Isi rincian di bawah ini untuk menerima estimasi awal atau mengatur jadwal survei lahan.
              </p>

              {submitted ? (
                <div className="p-8 text-center bg-[#0D160E] border border-emerald-500/40 rounded-xl space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                  <h4 className="text-base font-bold text-emerald-100">
                    Permintaan Konsultasi Diterima!
                  </h4>
                  <p className="text-xs text-emerald-200/80 leading-relaxed max-w-md mx-auto">
                    Terima kasih. Anda telah dialihkan ke saluran WhatsApp resmi PT Golden Phi
                    Construction. Tim kami akan segera menindaklanjuti rencana rancang bangun Anda.
                  </p>
                  <button
                    onClick={() => setSubmitted(false)}
                    className="px-5 py-2 text-xs font-semibold rounded bg-neutral-800 text-neutral-200 hover:text-white"
                  >
                    Kirim Formulir Lain
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-300 font-medium mb-1">
                        Nama Lengkap *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Bpk. Bambang Wijaya"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-300 font-medium mb-1">
                        Nomor WhatsApp / HP *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="0812xxxxxxxx"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-neutral-300 font-medium mb-1">
                        Tipe Layanan
                      </label>
                      <select
                        value={projectType}
                        onChange={(e) => setProjectType(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value="Pembangunan rumah">Pembangunan Rumah Baru</option>
                        <option value="Renovasi rumah">Renovasi & Re-Desain Fasad</option>
                        <option value="Interior">Desain Interior & Custom Woodwork</option>
                        <option value="Bangunan komersial">Gedung / Komersial</option>
                        <option value="MEP">Mekanikal, Elektrikal & Plumbing</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-neutral-300 font-medium mb-1">
                        Perkiraan Budget
                      </label>
                      <select
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value="< Rp 500 Juta">&lt; Rp 500 Juta</option>
                        <option value="Rp 500 Juta - Rp 1 Miliar">Rp 500 Juta - Rp 1 Miliar</option>
                        <option value="Rp 1 Miliar - Rp 3 Miliar">Rp 1 Miliar - Rp 3 Miliar</option>
                        <option value="> Rp 3 Miliar">&gt; Rp 3 Miliar</option>
                        <option value="Belum ditentukan">Belum ditentukan</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-neutral-300 font-medium mb-1">
                      Lokasi Proyek (Kota / Wilayah)
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Sentul City, Bogor atau Kebayoran Baru, Jakarta Selatan"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-neutral-300 font-medium mb-1">
                      Pesan atau Kebutuhan Spesifik
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Ceritakan rencana luas bangunan, konsep hunian yang disukai, atau jadwal target pembangunan..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      className="w-full py-3.5 rounded text-xs font-bold tracking-wider uppercase text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg"
                    >
                      <Send className="w-4 h-4" />
                      <span>Kirim Formulir Konsultasi</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
