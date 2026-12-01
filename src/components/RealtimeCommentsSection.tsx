import React, { useState, useMemo } from 'react';
import { useRealtimeComments } from '../hooks/useRealtimeComments';
import { useData } from '../context/DataContext';
import {
  MessageSquare,
  Send,
  Star,
  Trash2,
  ThumbsUp,
  Radio,
  Clock,
  Sparkles,
  ShieldCheck,
  User,
  StarHalf,
} from 'lucide-react';

interface RealtimeCommentsSectionProps {
  targetId: string;
  targetTitle?: string;
  isAdminView?: boolean; // Only admin panel can delete and moderate
}

export const RealtimeCommentsSection: React.FC<RealtimeCommentsSectionProps> = ({
  targetId,
  targetTitle,
  isAdminView = false,
}) => {
  const { currentUser, notify } = useData();
  const {
    comments,
    isConnected,
    activeViewers,
    isSubmitting,
    addComment,
    deleteComment,
    likeComment,
  } = useRealtimeComments(targetId);

  const [authorName, setAuthorName] = useState(
    currentUser ? 'PT Golden Phi Official' : ''
  );
  const [authorRole, setAuthorRole] = useState(
    currentUser ? 'Tim Resmi GPC' : 'Calon Klien'
  );
  const [content, setContent] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [hasRated, setHasRated] = useState(false); // Default false so rating starts at 0

  // Filter out any stale seed comments
  const cleanComments = useMemo(() => {
    return comments.filter((c) => !c.id.startsWith('cmt-seed-'));
  }, [comments]);

  // Calculate real-time dynamic star ratings starting from 0
  const { averageRating, ratedCount } = useMemo(() => {
    const rated = cleanComments.filter((c) => typeof c.rating === 'number' && c.rating > 0);
    if (rated.length === 0) {
      return { averageRating: 0, ratedCount: 0 };
    }
    const sum = rated.reduce((acc, c) => acc + (c.rating || 0), 0);
    const avg = Number((sum / rated.length).toFixed(1));
    return { averageRating: avg, ratedCount: rated.length };
  }, [cleanComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      notify('Harap tuliskan komentar atau tanggapan Anda.', 'error');
      return;
    }
    if (!authorName.trim()) {
      notify('Harap isi nama Anda.', 'error');
      return;
    }

    await addComment({
      authorName: authorName.trim(),
      authorRole,
      content: content.trim(),
      rating: hasRated ? rating : undefined,
      isOwner: Boolean(currentUser),
    });

    setContent('');
    setHasRated(false);
    notify('Komentar berhasil dikirimkan secara real-time!', 'success');
  };

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMins / 60);

      if (diffMins < 1) return 'Baru saja';
      if (diffMins < 60) return `${diffMins} menit lalu`;
      if (diffHours < 24) return `${diffHours} jam lalu`;

      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return 'Baru saja';
    }
  };

  return (
    <div className="rounded-2xl bg-[#0D0D0D] border border-[#D4AF37]/35 p-6 sm:p-8 space-y-8 shadow-2xl">
      {/* Header bar with Real-time Status & Live Rating Summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-neutral-900">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#D4AF37]" />
            <h3 className="text-xl font-bold font-serif-luxury text-neutral-100">
              Diskusi & Ulasan Real-Time
            </h3>
          </div>
          <p className="text-xs text-neutral-400">
            {targetTitle ? `Percakapan langsung seputar ${targetTitle}` : 'Tanggapan dan ulasan langsung dari klien & arsitek'}
          </p>
        </div>

        {/* Real-time Dynamic Star Rating Summary (Starts at 0.0) */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="p-3 rounded-xl bg-[#141414] border border-[#D4AF37]/30 flex items-center gap-3">
            <div className="text-center">
              <span className="text-2xl font-black font-mono text-[#F5D76E] block leading-none">
                {averageRating > 0 ? averageRating.toFixed(1) : '0.0'}
              </span>
              <span className="text-[9px] text-neutral-500 uppercase tracking-wider block mt-1">
                Skor Rata-Rata
              </span>
            </div>

            <div className="h-8 w-px bg-neutral-800" />

            <div className="space-y-1">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3.5 h-3.5 ${
                      star <= Math.round(averageRating) && averageRating > 0
                        ? 'fill-[#F5D76E] text-[#F5D76E]'
                        : 'text-neutral-700'
                    }`}
                  />
                ))}
              </div>
              <div className="text-[10px] text-neutral-400 font-medium">
                {ratedCount > 0 ? (
                  <span className="text-[#F5D76E] font-semibold">{ratedCount} Ulasan Masuk</span>
                ) : (
                  <span>0 Penilaian (Belum ada ulasan)</span>
                )}
              </div>
            </div>
          </div>

          {/* Live Status Indicators */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#141414] border border-neutral-800 text-[11px] text-neutral-300">
              <Radio
                className={`w-3.5 h-3.5 ${
                  isConnected ? 'text-[#25D366] animate-pulse' : 'text-amber-500'
                }`}
              />
              <span className="font-medium">
                {isConnected ? 'Live Sync' : 'Menghubungkan...'}
              </span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#181818] border border-[#D4AF37]/30 text-[11px] text-[#F5D76E]">
              <span className="w-2 h-2 rounded-full bg-[#25D366] animate-ping" />
              <span className="font-semibold">{activeViewers} Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* New Comment Form (Available on public and admin) */}
      <form onSubmit={handleSubmit} className="p-5 rounded-xl bg-[#121212] border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5D76E] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tinggalkan Komentar Langsung</span>
          </h4>
          <span className="text-[10px] text-neutral-500 font-mono">
            Komentar otomatis disinkronkan secara real-time
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="block text-neutral-400 mb-1 font-medium">Nama Anda</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Contoh: Bapak Iryanto / Ibu Ratna"
                className="w-full pl-9 pr-3 py-2 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div>
            <label className="block text-neutral-400 mb-1 font-medium">Peran / Kategori</label>
            <select
              value={authorRole}
              onChange={(e) => setAuthorRole(e.target.value)}
              className="w-full px-3 py-2 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-neutral-100 focus:outline-none focus:border-[#D4AF37]"
            >
              {currentUser && <option value="Tim Resmi GPC">Tim Resmi PT Golden Phi</option>}
              <option value="Calon Klien">Calon Klien / Pemilik Tanah</option>
              <option value="Klien Pemilik">Klien Pemilik Proyek</option>
              <option value="Arsitek Konsultan">Arsitek / Konsultan Struktur</option>
              <option value="Investor Properti">Investor Properti</option>
              <option value="Pengunjung">Pengunjung Umum</option>
            </select>
          </div>
        </div>

        {/* Optional Star Rating (User selects stars to contribute to real-time average) */}
        <div className="flex items-center gap-3 pt-1">
          <label className="text-xs text-neutral-400 font-medium flex items-center gap-1.5 cursor-pointer">
            <input
              type="checkbox"
              checked={hasRated}
              onChange={(e) => setHasRated(e.target.checked)}
              className="accent-[#D4AF37] rounded"
            />
            <span>Beri Penilaian Bintang:</span>
          </label>

          {hasRated ? (
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  className="p-0.5 focus:outline-none transition-transform hover:scale-125"
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= rating
                        ? 'fill-[#F5D76E] text-[#F5D76E]'
                        : 'text-neutral-600'
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-[#F5D76E] ml-1.5">{rating}.0 / 5</span>
            </div>
          ) : (
            <span className="text-[11px] text-neutral-500 italic">
              Centang untuk menambahkan skor bintang ulasan
            </span>
          )}
        </div>

        {/* Comment textarea */}
        <div>
          <textarea
            required
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Tuliskan pertanyaan, tanggapan material bangunan, atau ulasan estetika di sini..."
            className="w-full p-3 bg-[#1A1A1A] border border-neutral-800 rounded-lg text-xs text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-[#D4AF37] leading-relaxed"
          />
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <p className="text-[11px] text-neutral-500">
            Komentar langsung masuk ke sistem dan terlihat secara real-time.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#AA821A] hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-lg shadow-[#D4AF37]/20 disabled:opacity-50"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Kirim Real-Time</span>
          </button>
        </div>
      </form>

      {/* Real-time Comments Stream */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-neutral-400 font-semibold px-1">
          <span>{cleanComments.length} Komentar Masuk</span>
          {isAdminView && (
            <span className="text-[#F5D76E] text-[11px] font-bold">
              ★ Mode Moderasi Admin (Tombol Hapus Aktif)
            </span>
          )}
          {!isAdminView && (
            <span className="flex items-center gap-1 text-[11px] text-[#25D366]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] animate-ping" />
              Terkoneksi Publik
            </span>
          )}
        </div>

        {cleanComments.length === 0 ? (
          <div className="text-center py-12 rounded-xl bg-[#101010] border border-neutral-900 space-y-2">
            <MessageSquare className="w-8 h-8 text-neutral-600 mx-auto" />
            <p className="text-xs text-neutral-300 font-medium">Belum ada komentar atau ulasan.</p>
            <p className="text-[11px] text-neutral-500">
              Penilaian bintang saat ini adalah 0.0 dan akan otomatis menyesuaikan secara real-time begitu ulasan pertama dikirimkan.
            </p>
          </div>
        ) : (
          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {cleanComments.map((comment) => (
              <div
                key={comment.id}
                className={`p-4 rounded-xl border transition-all ${
                  comment.isOwner
                    ? 'bg-[#141208] border-[#D4AF37]/50 shadow-md'
                    : 'bg-[#111111] border-neutral-800/80 hover:border-neutral-700'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-neutral-100">
                        {comment.authorName}
                      </span>

                      {comment.isOwner ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[10px] font-bold text-[#F5D76E]">
                          <ShieldCheck className="w-3 h-3 text-[#D4AF37]" />
                          <span>Tim Resmi GPC</span>
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded bg-neutral-800 text-[10px] font-medium text-neutral-300">
                          {comment.authorRole}
                        </span>
                      )}

                      {typeof comment.rating === 'number' && (
                        <div className="flex items-center gap-0.5 text-[#F5D76E] ml-1">
                          {Array.from({ length: comment.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-current" />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-neutral-500">
                      <Clock className="w-3 h-3" />
                      <span>{formatDate(comment.createdAt)}</span>
                    </div>
                  </div>

                  {/* CRITICAL: Delete button is ONLY rendered in Admin view as requested by user */}
                  {isAdminView && (
                    <button
                      onClick={() => deleteComment(comment.id)}
                      className="px-2.5 py-1 text-[11px] font-semibold text-red-400 bg-red-950/40 border border-red-500/30 hover:bg-red-900/60 transition-colors rounded flex items-center gap-1.5"
                      title="Hapus Komentar dari Sistem (Hanya di Admin)"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>

                <p className="mt-2 text-xs text-neutral-200 leading-relaxed font-light">
                  {comment.content}
                </p>

                {/* Like Button */}
                <div className="mt-3 pt-2.5 border-t border-neutral-900/60 flex items-center justify-between text-xs">
                  <button
                    onClick={() => likeComment(comment.id)}
                    className="inline-flex items-center gap-1.5 text-[11px] text-neutral-400 hover:text-[#F5D76E] transition-colors"
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span>Bermanfaat ({comment.likes || 0})</span>
                  </button>

                  <span className="text-[10px] text-neutral-600 font-mono">
                    ID: {comment.id.slice(-6)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
