import React, { useState } from 'react';
import { GPCLogo } from './GPCLogo';
import { useData } from '../context/DataContext';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPage: string;
  onNavigate: (page: string, params?: { projectId?: string }) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate }) => {
  const { currentUser } = useData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'beranda', label: 'Beranda' },
    { id: 'tentang', label: 'Tentang Kami' },
    { id: 'portofolio', label: 'Portofolio' },
    { id: 'layanan', label: 'Layanan' },
    { id: 'laporan', label: 'Laporan Publik' },
    { id: 'kontak', label: 'Kontak' },
  ];

  const handleLinkClick = (pageId: string) => {
    onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#080808]/95 backdrop-blur-md border-b border-[#D4AF37]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark / Emblem (Stealth double click opens owner photo manager) */}
        <button
          onClick={() => handleLinkClick('beranda')}
          onDoubleClick={() => handleLinkClick(currentUser ? 'admin-dashboard' : 'admin-login')}
          title="PT Golden Phi Construction"
          className="text-left focus:outline-none group transition-transform duration-200 hover:scale-[1.01]"
        >
          <GPCLogo variant="horizontal" size="md" />
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {navLinks.map((link) => {
            const isActive = currentPage === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`transition-all duration-200 whitespace-nowrap py-1 relative ${
                  isActive
                    ? 'text-[#F5D76E] font-semibold'
                    : 'text-neutral-300 hover:text-[#D4AF37]'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#F5D76E] via-[#D4AF37] to-[#9C7615]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Hamburger Toggle */}
        <div className="flex lg:hidden items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-neutral-300 hover:text-[#D4AF37] focus:outline-none"
            aria-label="Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#0A0A0A] border-b border-[#D4AF37]/30 px-6 py-6">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleLinkClick(link.id)}
                className={`text-left text-base py-2 border-b border-neutral-900 transition-colors ${
                  currentPage === link.id
                    ? 'text-[#F5D76E] font-semibold'
                    : 'text-neutral-300 hover:text-[#D4AF37]'
                }`}
              >
                {link.label}
              </button>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};
