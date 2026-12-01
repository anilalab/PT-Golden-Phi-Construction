import React, { useState, useEffect } from 'react';
import { DataProvider, useData } from './context/DataContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastNotification } from './components/ToastNotification';

// Public Pages
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { PortfolioPage } from './pages/PortfolioPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ServicesPage } from './pages/ServicesPage';
import { ReportsPage } from './pages/ReportsPage';
import { ContactPage } from './pages/ContactPage';

// Admin Pages
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminLayout } from './pages/admin/AdminLayout';
import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminProjects } from './pages/admin/AdminProjects';
import { AdminProjectForm } from './pages/admin/AdminProjectForm';
import { AdminReports } from './pages/admin/AdminReports';
import { AdminServices } from './pages/admin/AdminServices';
import { AdminMediaLibrary } from './pages/admin/AdminMediaLibrary';
import { AdminCompanyProfile } from './pages/admin/AdminCompanyProfile';
import { AdminUsers } from './pages/admin/AdminUsers';
import { AdminDeploymentGuide } from './pages/admin/AdminDeploymentGuide';

function AppContent() {
  const { currentUser } = useData();

  // Navigation State
  const [currentPage, setCurrentPage] = useState<string>('beranda');
  const [selectedProjectId, setSelectedProjectId] = useState<string>('gpc-prj-01');

  // Admin Dashboard Active Tab
  const [adminTab, setAdminTab] = useState<string>('overview');
  const [adminEditingProjectId, setAdminEditingProjectId] = useState<string | undefined>(undefined);

  // Sync hash or route on load & hashchange
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace('#', '');
      if (['admin', 'admin/login', 'pemilik', 'owner', 'internal'].includes(hash)) {
        setCurrentPage(currentUser ? 'admin-dashboard' : 'admin-login');
      } else if (hash.startsWith('proyek/')) {
        const pId = hash.replace('proyek/', '');
        setSelectedProjectId(pId);
        setCurrentPage('proyek-detail');
      } else if (['beranda', 'tentang', 'portofolio', 'layanan', 'laporan', 'kontak'].includes(hash)) {
        setCurrentPage(hash);
      }
    };

    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [currentUser]);

  // Global stealth shortcut for owner (Ctrl+Shift+A or Alt+P or Alt+A)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key.toLowerCase() === 'a' && (e.ctrlKey || e.metaKey) && e.shiftKey) ||
        (e.key.toLowerCase() === 'a' && e.altKey) ||
        (e.key.toLowerCase() === 'p' && e.altKey)
      ) {
        e.preventDefault();
        setCurrentPage(currentUser ? 'admin-dashboard' : 'admin-login');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentUser]);

  // Handle page navigation
  const handleNavigate = (page: string, params?: { projectId?: string }) => {
    if (params?.projectId) {
      setSelectedProjectId(params.projectId);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update URL hash
    if (page === 'proyek-detail' && params?.projectId) {
      window.location.hash = `proyek/${params.projectId}`;
    } else if (page === 'admin-dashboard') {
      window.location.hash = 'admin';
    } else if (page === 'admin-login') {
      window.location.hash = 'admin/login';
    } else {
      window.location.hash = page;
    }
  };

  // Open Project Form in Admin
  const handleOpenAdminProjectForm = (projectId?: string) => {
    setAdminEditingProjectId(projectId);
    setAdminTab('project-form');
  };

  // If user requests admin dashboard but is not logged in, show login page
  if (currentPage === 'admin-dashboard' && !currentUser) {
    return (
      <AdminLoginPage
        onLoginSuccess={() => handleNavigate('admin-dashboard')}
        onNavigateHome={() => handleNavigate('beranda')}
      />
    );
  }

  // Admin Login Page
  if (currentPage === 'admin-login') {
    return (
      <AdminLoginPage
        onLoginSuccess={() => handleNavigate('admin-dashboard')}
        onNavigateHome={() => handleNavigate('beranda')}
      />
    );
  }

  // Admin Dashboard Shell
  if (currentPage === 'admin-dashboard' && currentUser) {
    return (
      <AdminLayout
        currentTab={adminTab}
        onTabChange={(tab) => setAdminTab(tab)}
        onNavigatePublic={() => handleNavigate('beranda')}
      >
        {adminTab === 'overview' && (
          <AdminOverview
            onNavigateTab={(tab) => setAdminTab(tab)}
            onOpenProjectForm={handleOpenAdminProjectForm}
          />
        )}
        {adminTab === 'projects' && (
          <AdminProjects
            onOpenForm={handleOpenAdminProjectForm}
            onViewProjectPublic={(pId) => handleNavigate('proyek-detail', { projectId: pId })}
          />
        )}
        {adminTab === 'project-form' && (
          <AdminProjectForm
            projectId={adminEditingProjectId}
            onClose={() => setAdminTab('projects')}
          />
        )}
        {adminTab === 'media' && <AdminMediaLibrary />}
        {adminTab === 'reports' && <AdminReports />}
        {adminTab === 'services' && <AdminServices />}
        {adminTab === 'profile' && <AdminCompanyProfile />}
        {adminTab === 'admins' && <AdminUsers />}
        {adminTab === 'deployment-guide' && <AdminDeploymentGuide />}
      </AdminLayout>
    );
  }

  // Public Layout
  return (
    <div className="flex flex-col min-h-screen bg-[#080808]">
      <Navbar currentPage={currentPage} onNavigate={handleNavigate} />

      <main className="flex-1">
        {currentPage === 'beranda' && <HomePage onNavigate={handleNavigate} />}
        {currentPage === 'tentang' && <AboutPage onNavigate={handleNavigate} />}
        {currentPage === 'portofolio' && <PortfolioPage onNavigate={handleNavigate} />}
        {currentPage === 'proyek-detail' && (
          <ProjectDetailPage
            projectId={selectedProjectId}
            onNavigate={handleNavigate}
          />
        )}
        {currentPage === 'layanan' && <ServicesPage onNavigate={handleNavigate} />}
        {currentPage === 'laporan' && <ReportsPage onNavigate={handleNavigate} />}
        {currentPage === 'kontak' && <ContactPage />}
      </main>

      <Footer onNavigate={handleNavigate} />
      <ToastNotification />
    </div>
  );
}

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}
