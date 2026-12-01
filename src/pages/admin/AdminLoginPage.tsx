import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { GPCLogo } from '../../components/GPCLogo';
import { Lock, Mail, ShieldCheck, AlertCircle, KeyRound, Eye, EyeOff } from 'lucide-react';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  onNavigateHome: () => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  onNavigateHome,
}) => {
  const { login } = useData();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Silakan ketik email dan kata sandi administrator terlebih dahulu.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      if (res.success) {
        setPassword('');
        onLoginSuccess();
      } else {
        setError(res.error || 'Autentikasi gagal. Periksa kembali email dan kata sandi.');
      }
    } catch (err: any) {
      setError(err?.message || 'Terjadi kesalahan sistem.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,#211a0b_0%,#080808_70%)] pointer-events-none" />

      <div className="relative z-10 max-w-md w-full">
        {/* Return Button */}
        <div className="mb-6 text-center">
          <button
            onClick={onNavigateHome}
            className="text-xs text-neutral-400 hover:text-[#F5D76E] transition-colors"
          >
            ← Kembali ke Website Publik PT GPC
          </button>
        </div>

        {/* Login Box */}
        <div className="bg-[#101010] border border-[#D4AF37]/35 rounded-2xl p-8 sm:p-10 shadow-2xl space-y-6">
          <div className="flex flex-col items-center text-center">
            <GPCLogo variant="badge-minimal" size="sm" className="mb-3" />
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#1C1C1C] border border-[#D4AF37]/40 text-[11px] font-semibold text-[#F5D76E] uppercase tracking-wider mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Akses Manajemen Resmi PT Golden Phi</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold font-serif-luxury text-neutral-100">
              Sistem Manajemen Bangunan & Proyek
            </h1>
            <p className="text-xs text-neutral-400 mt-1 max-w-sm">
              Masukkan email dan kata sandi administrator secara manual untuk membuka panel manajemen.
            </p>
          </div>

          {error && (
            <div className="p-3.5 rounded-lg bg-[#220B0B] border border-red-500/40 text-red-200 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4 text-xs">
            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Email Administrator
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                <input
                  type="email"
                  required
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Ketik email administrator..."
                  className="w-full pl-10 pr-3.5 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-neutral-300 font-medium mb-1">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#D4AF37]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ketik kata sandi rahasia..."
                  className="w-full pl-10 pr-10 py-2.5 bg-[#181818] border border-neutral-800 rounded-lg text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-[#D4AF37]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-[#F5D76E] transition-colors"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 rounded-lg text-xs font-bold tracking-wider uppercase text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#D4AF37]/20 disabled:opacity-50"
              >
                {loading ? (
                  <span>Memverifikasi Sesi...</span>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Masuk ke Panel Manajemen</span>
                  </>
                )}
              </button>
            </div>
          </form>

          <div className="pt-4 border-t border-neutral-800/80 text-[11px] text-neutral-500 text-center">
            Halaman ini dilindungi. Hanya administrator terotorisasi yang mengetahui kata sandi yang dapat masuk.
          </div>
        </div>
      </div>
    </div>
  );
};
