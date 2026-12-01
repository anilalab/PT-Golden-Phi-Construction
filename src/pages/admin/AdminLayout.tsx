import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { GPCLogo } from '../../components/GPCLogo';
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Wrench,
  Building,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Database,
  ShieldCheck,
  BookOpen,
  Image as ImageIcon,
  Users,
} from 'lucide-react';

interface AdminLayoutProps {
  currentTab: string;
  onTabChange: (tab: string) => void;
  onNavigatePublic: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentTab,
  onTabChange,
  onNavigatePublic,
  children,
}) => {
  const { currentUser, logout, isLiveSupabase, databaseMode } = useData();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'overview', label: 'Ringkasan Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Kelola Proyek Rumah', icon: FolderKanban },
    { id: 'media', label: 'Galeri & Kelola Foto', icon: ImageIcon },
    { id: 'reports', label: 'Laporan Bulanan & Mutu', icon: FileText },
    { id: 'services', label: 'Kelola Layanan', icon: Wrench },
    { id: 'profile', label: 'Profil Perusahaan', icon: Building },
    { id: 'admins', label: 'Kelola Akun Admin', icon: Users },
    { id: 'deployment-guide', label: 'Database & Deployment', icon: BookOpen },
  ];

  const handleSelect = (tabId: string) => {
    onTabChange(tabId);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#080808] text-neutral-100 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden bg-[#0D0D0D] border-b border-[#D4AF37]/30 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <GPCLogo variant="symbol" size="sm" />
          <span className="text-sm font-bold text-gold-gradient font-serif-luxury">
            Studio Bangunan & Proyek
          </span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-1.5 text-neutral-300 hover:text-[#D4AF37]"
        >
          {mobileSidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`${
          mobileSidebarOpen ? 'block' : 'hidden'
        } md:block w-full md:w-64 bg-[#0A0A0A] border-r border-[#D4AF37]/20 flex flex-col justify-between shrink-0 z-30`}
      >
        <div>
          {/* Logo brand lockup */}
          <div className="p-6 border-b border-neutral-900">
            <GPCLogo variant="horizontal" size="sm" />
            <div className="mt-2.5 flex items-center gap-1.5 text-[10px] uppercase font-mono tracking-wider text-[#D4AF37]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#F5D76E]" />
              <span>Manajemen Bangunan & Proyek</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelect(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-medium transition-all text-left ${
                    isActive
                      ? 'bg-gradient-to-r from-[#F5D76E]/20 via-[#D4AF37]/15 to-transparent text-[#F5D76E] border-l-2 border-[#D4AF37] font-semibold'
                      : 'text-neutral-400 hover:text-neutral-200 hover:bg-[#141414]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#F5D76E]' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Session & Actions */}
        <div className="p-4 border-t border-neutral-900 space-y-3">
          {/* Connection Status indicator */}
          <div className="p-2.5 rounded bg-[#121212] border border-neutral-800 text-[11px] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Database className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span className="text-neutral-300">Database:</span>
            </div>
            <span
              className={`font-mono text-[10px] font-bold ${
                databaseMode === 'neon' || isLiveSupabase ? 'text-emerald-400' : 'text-[#F5D76E]'
              }`}
            >
              {databaseMode === 'neon'
                ? 'Neon PostgreSQL'
                : isLiveSupabase
                ? 'Supabase Live'
                : 'Local Realtime'}
            </span>
          </div>

          {/* Logged in admin account */}
          <div className="text-[11px] text-neutral-400 px-1 truncate">
            <div className="text-neutral-200 font-medium truncate">{currentUser?.name || 'Administrator'}</div>
            <div className="text-neutral-400 text-[10px] truncate">{currentUser?.email}</div>
          </div>

          <div className="space-y-1 pt-1">
            <button
              onClick={onNavigatePublic}
              className="w-full flex items-center justify-center gap-2 py-2 rounded text-xs font-medium text-neutral-300 bg-[#161616] hover:bg-[#202020] border border-neutral-800 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Lihat Web Publik</span>
            </button>

            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded text-xs font-medium text-red-300 hover:bg-red-950/40 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar Sesi</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 bg-[#080808] overflow-y-auto">
        <div className="p-3.5 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">{children}</div>
      </main>
    </div>
  );
};
