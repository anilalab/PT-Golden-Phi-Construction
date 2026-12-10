import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import {
  CompanyProfile,
  Project,
  Report,
  ServiceItem,
  MediaImage,
  AdminUser,
} from '../types/database';
import {
  INITIAL_COMPANY_PROFILE,
  INITIAL_PROJECTS,
  INITIAL_SERVICES,
  INITIAL_REPORTS,
  INITIAL_MEDIA_IMAGES,
  INITIAL_ADMIN_USERS,
} from '../lib/initialData';
import {
  offloadProjectImagesToServer,
  normalizeStaticImagePath,
  optimizeCloudinaryUrl,
  isBlockedImageDataUrl,
} from '../utils/imageUploadService';
import {
  setInMemoryAuthToken,
  getInMemoryAuthToken,
  getAuthHeaders,
} from '../utils/authSession';

interface NotificationState {
  type: 'success' | 'error' | 'info';
  message: string;
}

interface DataContextType {
  companyProfile: CompanyProfile;
  projects: Project[];
  services: ServiceItem[];
  reports: Report[];
  mediaImages: MediaImage[];
  adminUsers: AdminUser[];
  currentUser: AdminUser | null;
  isLiveSupabase: boolean;
  databaseMode: 'neon' | 'local';
  notification: NotificationState | null;
  notify: (message: string, type?: 'success' | 'error' | 'info') => void;
  updateCompanyProfile: (data: Partial<CompanyProfile>) => Promise<boolean>;
  addProject: (data: Omit<Project, 'id' | 'created_at' | 'updated_at'>) => Promise<string>;
  updateProject: (id: string, data: Partial<Project>) => Promise<boolean>;
  deleteProject: (id: string) => Promise<boolean>;
  deleteProjectImage: (projectId: string, imageUrl: string) => Promise<boolean>;
  addProjectImage: (projectId: string, imageUrl: string) => Promise<boolean>;
  setProjectCoverImage: (projectId: string, imageUrl: string) => Promise<boolean>;
  addReport: (data: Omit<Report, 'id' | 'created_at' | 'updated_at'>) => Promise<string>;
  updateReport: (id: string, data: Partial<Report>) => Promise<boolean>;
  deleteReport: (id: string) => Promise<boolean>;
  addMediaImage: (data: Omit<MediaImage, 'id' | 'uploaded_at'>) => Promise<string>;
  deleteMediaImage: (id: string) => Promise<boolean>;
  addAdminUser: (data: Omit<AdminUser, 'id' | 'created_at'>) => Promise<string>;
  updateAdminUser: (id: string, data: Partial<AdminUser>) => Promise<boolean>;
  deleteAdminUser: (id: string) => Promise<boolean>;
  addService: (data: Omit<ServiceItem, 'id'>) => Promise<string>;
  updateService: (id: string, data: Partial<ServiceItem>) => Promise<boolean>;
  deleteService: (id: string) => Promise<boolean>;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  resetToInitialData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

function sanitizeProjects(list: Project[]): Project[] {
  return list.map((p) => {
    const cover = normalizeStaticImagePath(p.cover_image);
    const cleanGallery = Array.from(
      new Set((p.gallery_images || []).map((g) => normalizeStaticImagePath(g)).filter(Boolean))
    );
    const finalGallery = cleanGallery.length > 0 ? cleanGallery : cover ? [cover] : [];
    return {
      ...p,
      cover_image: cover,
      gallery_images: finalGallery,
      ...(p.before_image ? { before_image: normalizeStaticImagePath(p.before_image) } : {}),
      ...(p.progress_image ? { progress_image: normalizeStaticImagePath(p.progress_image) } : {}),
      ...(p.after_image ? { after_image: normalizeStaticImagePath(p.after_image) } : {}),
    };
  });
}

function sanitizeAdminUsers(list: AdminUser[]): AdminUser[] {
  return list.map((u) => {
    const { password: _removedPassword, ...rest } = u;
    return rest.name === 'Ir. Hendra Pratama' ||
      rest.name === 'Ir. Hendra Pratama (Direktur Utama)'
      ? { ...rest, name: 'Bapak Iryanto' }
      : rest;
  });
}

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<NotificationState | null>(null);
  const isLiveSupabase = false;
  const [databaseMode, setDatabaseMode] = useState<'neon' | 'local'>('neon');

  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(INITIAL_COMPANY_PROFILE);
  const [projects, setProjects] = useState<Project[]>(INITIAL_PROJECTS);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [reports, setReports] = useState<Report[]>(INITIAL_REPORTS);
  const [mediaImages, setMediaImages] = useState<MediaImage[]>(INITIAL_MEDIA_IMAGES);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);

  // In-memory session state only (no localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AdminUser | null>(null);

  const projectsRef = useRef<Project[]>(projects);
  const mediaRef = useRef<MediaImage[]>(mediaImages);
  const reportsRef = useRef<Report[]>(reports);
  const servicesRef = useRef<ServiceItem[]>(services);

  useEffect(() => {
    projectsRef.current = projects;
  }, [projects]);

  useEffect(() => {
    mediaRef.current = mediaImages;
  }, [mediaImages]);

  useEffect(() => {
    reportsRef.current = reports;
  }, [reports]);

  useEffect(() => {
    servicesRef.current = services;
  }, [services]);

  const notify = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setNotification({ message, type });
    setTimeout(() => {
      setNotification((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  };

  // Hydrate directly from Neon DB backend & subscribe to real-time WebSocket updates
  useEffect(() => {
    let isMounted = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const applyServerPayload = (serverData: any) => {
      if (!serverData || !isMounted) return;
      if (serverData.databaseMode === 'neon' || serverData.databaseMode === 'local') {
        setDatabaseMode(serverData.databaseMode);
      }
      if (Array.isArray(serverData.adminUsers) && serverData.adminUsers.length > 0) {
        setAdminUsers(sanitizeAdminUsers(serverData.adminUsers));
      }
      if (Array.isArray(serverData.projects) && serverData.projects.length > 0) {
        const clean = sanitizeProjects(serverData.projects);
        projectsRef.current = clean;
        setProjects(clean);
      }
      if (Array.isArray(serverData.media) && (serverData.media.length > 0 || serverData.databaseMode === 'neon')) {
        const cleanMedia = serverData.media.map((m: MediaImage) => ({
          ...m,
          url: normalizeStaticImagePath(m.url),
        }));
        mediaRef.current = cleanMedia;
        setMediaImages(cleanMedia);
      }
      if (Array.isArray(serverData.services) && serverData.services.length > 0) {
        const cleanServices = serverData.services.map((s: ServiceItem) => ({
          ...s,
          image_url: normalizeStaticImagePath(s.image_url),
        }));
        servicesRef.current = cleanServices;
        setServices(cleanServices);
      }
      if (Array.isArray(serverData.reports) && serverData.reports.length > 0) {
        const cleanReports = serverData.reports.map((r: Report) => ({
          ...r,
          images: (r.images || []).map((img) => normalizeStaticImagePath(img)).filter(Boolean),
        }));
        reportsRef.current = cleanReports;
        setReports(cleanReports);
      }
      if (serverData.profile) {
        const legacyPhones = new Set(['+62 812-8899-7726', '081296159086']);
        const legacyWhatsapps = new Set(['6281288997726', '6281296159086', '081296159086']);
        const normalizedProfile = {
          ...serverData.profile,
          ...(legacyPhones.has(serverData.profile.phone) || !serverData.profile.phone
            ? { phone: '+62 857-1224-9699' }
            : {}),
          ...(legacyWhatsapps.has(serverData.profile.whatsapp) || !serverData.profile.whatsapp
            ? { whatsapp: '6285712249699' }
            : {}),
        };
        setCompanyProfile((prev) => ({ ...prev, ...normalizedProfile }));
      }
    };

    const bootstrapFromServer = async () => {
      try {
        const res = await fetch('/api/all-data');
        if (res.ok && isMounted) {
          const serverData = await res.json();
          applyServerPayload(serverData);
        }
      } catch (err) {
        console.warn('Gagal mengambil data awal dari server:', err);
      }
    };

    let wsConnected = false;
    let wsFailures = 0;
    let pollTimer: ReturnType<typeof setInterval> | null = null;

    const pollServerData = async () => {
      if (!isMounted || wsConnected || document.hidden) return;
      try {
        const res = await fetch('/api/all-data');
        if (!res.ok || !isMounted) return;
        const serverData = await res.json();
        applyServerPayload(serverData);
      } catch {
        // Ignore transient poll errors
      }
    };

    const connectWebSocket = () => {
      if (!isMounted || wsFailures >= 3) return;
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        ws = new WebSocket(`${protocol}//${window.location.host}`);

        ws.onopen = () => {
          wsConnected = true;
          wsFailures = 0;
          ws?.send(JSON.stringify({ type: 'join', targetId: 'all' }));
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'init:all') {
              applyServerPayload(msg);
            } else if (msg.type === 'projects:updated' && Array.isArray(msg.projects)) {
              const clean = sanitizeProjects(msg.projects);
              projectsRef.current = clean;
              setProjects(clean);
            } else if (msg.type === 'media:updated' && Array.isArray(msg.media)) {
              const cleanMedia = msg.media.map((m: MediaImage) => ({
                ...m,
                url: normalizeStaticImagePath(m.url),
              }));
              mediaRef.current = cleanMedia;
              setMediaImages(cleanMedia);
            } else if (msg.type === 'profile:updated' && msg.profile) {
              const legacyPhones = new Set(['+62 812-8899-7726', '081296159086']);
              const legacyWhatsapps = new Set(['6281288997726', '6281296159086', '081296159086']);
              const normalizedProfile = {
                ...msg.profile,
                ...(legacyPhones.has(msg.profile.phone) || !msg.profile.phone
                  ? { phone: '+62 857-1224-9699' }
                  : {}),
                ...(legacyWhatsapps.has(msg.profile.whatsapp) || !msg.profile.whatsapp
                  ? { whatsapp: '6285712249699' }
                  : {}),
              };
              setCompanyProfile((prev) => ({ ...prev, ...normalizedProfile }));
            } else if (msg.type === 'services:updated' && Array.isArray(msg.services)) {
              const cleanServices = msg.services.map((s: ServiceItem) => ({
                ...s,
                image_url: optimizeCloudinaryUrl(s.image_url),
              }));
              servicesRef.current = cleanServices;
              setServices(cleanServices);
            } else if (msg.type === 'reports:updated' && Array.isArray(msg.reports)) {
              const cleanReports = msg.reports.map((r: Report) => ({
                ...r,
                images: (r.images || []).map((img) => optimizeCloudinaryUrl(img)).filter(Boolean),
              }));
              reportsRef.current = cleanReports;
              setReports(cleanReports);
            } else if (msg.type === 'adminUsers:updated' && Array.isArray(msg.adminUsers)) {
              setAdminUsers(sanitizeAdminUsers(msg.adminUsers));
            }
          } catch {
            // Ignore malformed WS message
          }
        };

        ws.onclose = () => {
          const wasConnected = wsConnected;
          wsConnected = false;
          if (!wasConnected) {
            wsFailures += 1;
          }
          if (isMounted && wsFailures < 3) {
            reconnectTimer = setTimeout(connectWebSocket, 3000);
          }
        };

        ws.onerror = () => {
          wsConnected = false;
        };
      } catch {
        wsConnected = false;
        wsFailures += 1;
      }
    };

    bootstrapFromServer();
    connectWebSocket();
    pollTimer = setInterval(pollServerData, 60000);

    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pollTimer) clearInterval(pollTimer);
      if (ws) ws.close();
    };
  }, []);

  const syncProjectsToServer = async (nextProjects: Project[]): Promise<boolean> => {
    try {
      const res = await fetch('/api/projects/sync', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ projects: nextProjects }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal menyimpan proyek ke Neon PostgreSQL.', 'error');
        return false;
      }
      return true;
    } catch (err) {
      console.warn('Gagal menyinkronkan proyek ke server:', err);
      notify('Gagal terhubung ke server saat menyimpan proyek.', 'error');
      return false;
    }
  };

  const syncMediaToServer = async (nextMedia: MediaImage[]): Promise<boolean> => {
    try {
      const res = await fetch('/api/media', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ media: nextMedia }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal menyimpan media ke Neon PostgreSQL.', 'error');
        return false;
      }
      return true;
    } catch (err) {
      console.warn('Gagal menyinkronkan media ke server:', err);
      notify('Gagal terhubung ke server saat menyimpan media.', 'error');
      return false;
    }
  };

  // Actions
  const updateCompanyProfile = async (data: Partial<CompanyProfile>): Promise<boolean> => {
    try {
      const updated: CompanyProfile = {
        ...companyProfile,
        ...data,
        last_updated: new Date().toISOString().split('T')[0],
      };

      const res = await fetch('/api/company-profile', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(updated),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal memperbarui profil perusahaan di Neon DB.', 'error');
        return false;
      }

      setCompanyProfile(updated);
      notify('Profil perusahaan berhasil disimpan permanen ke Neon PostgreSQL!', 'success');
      return true;
    } catch (err) {
      console.error(err);
      notify('Gagal memperbarui profil perusahaan', 'error');
      return false;
    }
  };

  const addProject = async (
    data: Omit<Project, 'id' | 'created_at' | 'updated_at'>
  ): Promise<string> => {
    const newId = 'gpc-prj-' + Date.now();
    const now = new Date().toISOString();

    const cleanGallery = (data.gallery_images || []).filter((img) => img !== data.cover_image);
    const finalGallery = data.cover_image
      ? [data.cover_image, ...cleanGallery]
      : data.gallery_images || [];

    const draftProject: Project = {
      ...data,
      cover_image: data.cover_image || (finalGallery.length > 0 ? finalGallery[0] : ''),
      gallery_images: finalGallery,
      id: newId,
      created_at: now,
      updated_at: now,
    };

    const newProject = await offloadProjectImagesToServer(draftProject);
    const nextProjects = [newProject, ...projectsRef.current];

    const saved = await syncProjectsToServer(nextProjects);
    if (!saved) return '';

    projectsRef.current = nextProjects;
    setProjects(nextProjects);

    if (newProject.cover_image) {
      await addMediaImage({
        url: newProject.cover_image,
        name: `${data.title} (Foto Sampul)`,
        category: 'proyek',
        project_id: newId,
      });
    }

    notify(`Proyek "${data.title}" berhasil disimpan permanen ke Neon PostgreSQL!`, 'success');
    return newId;
  };

  const updateProject = async (id: string, data: Partial<Project>): Promise<boolean> => {
    const now = new Date().toISOString();
    const currentItem = projectsRef.current.find((p) => p.id === id);
    if (!currentItem) return false;

    const merged: Project = { ...currentItem, ...data, updated_at: now };
    if (merged.cover_image) {
      const cleanGallery = (merged.gallery_images || []).filter((img) => img !== merged.cover_image);
      merged.gallery_images = [merged.cover_image, ...cleanGallery];
    }

    const updatedProject = await offloadProjectImagesToServer(merged);
    const nextProjects = projectsRef.current.map((item) =>
      item.id === id ? updatedProject : item
    );

    const saved = await syncProjectsToServer(nextProjects);
    if (!saved) return false;

    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    notify('Data & foto proyek berhasil diperbarui di Neon PostgreSQL!', 'success');
    return true;
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    const nextProjects = projectsRef.current.filter((item) => item.id !== id);
    const saved = await syncProjectsToServer(nextProjects);
    if (!saved) return false;

    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    notify('Proyek berhasil dihapus dari database', 'info');
    return true;
  };

  const deleteProjectImage = async (projectId: string, imageUrl: string): Promise<boolean> => {
    const nextProjects = projectsRef.current.map((p) => {
      if (p.id === projectId) {
        const updatedGallery = (p.gallery_images || []).filter((img) => img !== imageUrl);
        let newCover = p.cover_image;
        if (p.cover_image === imageUrl) {
          newCover = updatedGallery.length > 0 ? updatedGallery[0] : '';
        }
        return {
          ...p,
          cover_image: newCover,
          gallery_images: updatedGallery,
          before_image: p.before_image === imageUrl ? '' : p.before_image,
          progress_image: p.progress_image === imageUrl ? '' : p.progress_image,
          after_image: p.after_image === imageUrl ? '' : p.after_image,
          updated_at: new Date().toISOString(),
        };
      }
      return p;
    });
    const saved = await syncProjectsToServer(nextProjects);
    if (!saved) return false;

    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    notify('Foto berhasil dihapus dari proyek.', 'info');
    return true;
  };

  const addProjectImage = async (projectId: string, imageUrl: string): Promise<boolean> => {
    if (isBlockedImageDataUrl(imageUrl)) {
      notify('Data Base64 tidak diperbolehkan. Silakan unggah foto ke Cloudinary.', 'error');
      return false;
    }
    const safeUrl = normalizeStaticImagePath(imageUrl);
    if (!safeUrl) {
      notify('URL foto tidak valid.', 'error');
      return false;
    }

    const nextProjects = projectsRef.current.map((p) => {
      if (p.id === projectId) {
        const gallery = p.gallery_images || [];
        if (gallery.includes(safeUrl)) return p;
        const newGallery = [...gallery, safeUrl];
        return {
          ...p,
          gallery_images: newGallery,
          cover_image: p.cover_image || safeUrl,
          updated_at: new Date().toISOString(),
        };
      }
      return p;
    });

    const saved = await syncProjectsToServer(nextProjects);
    if (!saved) return false;

    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    notify('Foto berhasil ditambahkan dan disimpan permanen ke Neon DB!', 'success');
    return true;
  };

  const setProjectCoverImage = async (projectId: string, imageUrl: string): Promise<boolean> => {
    if (isBlockedImageDataUrl(imageUrl)) {
      notify('Data Base64 tidak diperbolehkan. Silakan unggah foto ke Cloudinary.', 'error');
      return false;
    }
    const safeUrl = normalizeStaticImagePath(imageUrl);
    if (!safeUrl) {
      notify('URL foto sampul tidak valid.', 'error');
      return false;
    }

    const nextProjects = projectsRef.current.map((p) => {
      if (p.id === projectId) {
        const cleanGallery = (p.gallery_images || []).filter((img) => img !== safeUrl);
        return {
          ...p,
          cover_image: safeUrl,
          gallery_images: [safeUrl, ...cleanGallery],
          updated_at: new Date().toISOString(),
        };
      }
      return p;
    });

    const saved = await syncProjectsToServer(nextProjects);
    if (!saved) return false;

    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    notify('Foto sampul berhasil dijadikan Slide #1 proyek.', 'success');
    return true;
  };

  const addReport = async (
    data: Omit<Report, 'id' | 'created_at' | 'updated_at'>
  ): Promise<string> => {
    const newId = 'rep-' + Date.now();
    const now = new Date().toISOString();
    const cleanImages = (data.images || [])
      .map((img) => normalizeStaticImagePath(img))
      .filter(Boolean);
    const newReport: Report = {
      ...data,
      images: cleanImages,
      id: newId,
      created_at: now,
      updated_at: now,
    };
    const nextReports = [newReport, ...reportsRef.current];
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reports: nextReports }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal menyimpan laporan ke Neon DB.', 'error');
        return '';
      }
    } catch {
      notify('Gagal terhubung ke server saat menyimpan laporan.', 'error');
      return '';
    }
    reportsRef.current = nextReports;
    setReports(nextReports);
    notify(`Laporan bulanan "${data.title}" (${data.period}) berhasil diterbitkan!`, 'success');
    return newId;
  };

  const updateReport = async (id: string, data: Partial<Report>): Promise<boolean> => {
    const now = new Date().toISOString();
    const cleanImages = data.images
      ? data.images.map((img) => normalizeStaticImagePath(img)).filter(Boolean)
      : undefined;
    const nextReports = reportsRef.current.map((item) =>
      item.id === id
        ? {
            ...item,
            ...data,
            ...(cleanImages !== undefined ? { images: cleanImages } : {}),
            updated_at: now,
          }
        : item
    );
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reports: nextReports }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal memperbarui laporan di Neon DB.', 'error');
        return false;
      }
    } catch {
      notify('Gagal terhubung ke server saat memperbarui laporan.', 'error');
      return false;
    }
    reportsRef.current = nextReports;
    setReports(nextReports);
    notify('Laporan berhasil diperbarui di Neon PostgreSQL!', 'success');
    return true;
  };

  const deleteReport = async (id: string): Promise<boolean> => {
    const nextReports = reportsRef.current.filter((item) => item.id !== id);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ reports: nextReports }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal menghapus laporan di Neon DB.', 'error');
        return false;
      }
    } catch {
      notify('Gagal terhubung ke server saat menghapus laporan.', 'error');
      return false;
    }
    reportsRef.current = nextReports;
    setReports(nextReports);
    notify('Laporan berhasil dihapus', 'info');
    return true;
  };

  const addMediaImage = async (
    data: Omit<MediaImage, 'id' | 'uploaded_at'>
  ): Promise<string> => {
    if (isBlockedImageDataUrl(data.url)) {
      notify('Data Base64 tidak diperbolehkan disimpan ke Neon DB. Unggah melalui Cloudinary.', 'error');
      return '';
    }
    const newId = 'img-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const safeUrl = normalizeStaticImagePath(data.url);
    if (!safeUrl) {
      notify('URL gambar tidak valid.', 'error');
      return '';
    }
    const newMedia: MediaImage = {
      ...data,
      url: safeUrl,
      id: newId,
      uploaded_at: new Date().toISOString().split('T')[0],
      size_kb: data.size_kb || Math.floor(Math.random() * 300 + 200),
    };
    const nextMedia = [newMedia, ...mediaRef.current];
    const saved = await syncMediaToServer(nextMedia);
    if (!saved) return '';

    mediaRef.current = nextMedia;
    setMediaImages(nextMedia);
    notify(`Foto "${data.name}" berhasil disimpan permanen ke Neon PostgreSQL!`, 'success');
    return newId;
  };

  const deleteMediaImage = async (id: string): Promise<boolean> => {
    const nextMedia = mediaRef.current.filter((img) => img.id !== id);
    const saved = await syncMediaToServer(nextMedia);
    if (!saved) return false;

    mediaRef.current = nextMedia;
    setMediaImages(nextMedia);
    notify('Foto berhasil dihapus dari database.', 'info');
    return true;
  };

  const addService = async (data: Omit<ServiceItem, 'id'>): Promise<string> => {
    const newId = 'srv-' + Date.now();
    const newService: ServiceItem = {
      ...data,
      image_url: normalizeStaticImagePath(data.image_url),
      id: newId,
    };
    const nextServices = [...servicesRef.current, newService];
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ services: nextServices }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal menyimpan layanan ke Neon DB.', 'error');
        return '';
      }
    } catch {
      notify('Gagal terhubung ke server saat menyimpan layanan.', 'error');
      return '';
    }
    servicesRef.current = nextServices;
    setServices(nextServices);
    notify(`Layanan "${data.title}" berhasil disimpan permanen ke Neon DB!`, 'success');
    return newId;
  };

  const updateService = async (id: string, data: Partial<ServiceItem>): Promise<boolean> => {
    const nextServices = servicesRef.current.map((item) =>
      item.id === id
        ? {
            ...item,
            ...data,
            ...(data.image_url !== undefined
              ? { image_url: normalizeStaticImagePath(data.image_url) }
              : {}),
          }
        : item
    );
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ services: nextServices }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal memperbarui layanan di Neon DB.', 'error');
        return false;
      }
    } catch {
      notify('Gagal terhubung ke server saat memperbarui layanan.', 'error');
      return false;
    }
    servicesRef.current = nextServices;
    setServices(nextServices);
    notify('Layanan berhasil diperbarui di Neon PostgreSQL!', 'success');
    return true;
  };

  const deleteService = async (id: string): Promise<boolean> => {
    const nextServices = servicesRef.current.filter((item) => item.id !== id);
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ services: nextServices }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        notify(err.error || 'Gagal menghapus layanan di Neon DB.', 'error');
        return false;
      }
    } catch {
      notify('Gagal terhubung ke server saat menghapus layanan.', 'error');
      return false;
    }
    servicesRef.current = nextServices;
    setServices(nextServices);
    notify('Layanan berhasil dihapus', 'info');
    return true;
  };

  const addAdminUser = async (
    data: Omit<AdminUser, 'id' | 'created_at'>
  ): Promise<string> => {
    const newId = 'usr-' + Date.now();
    const now = new Date().toISOString().split('T')[0];
    const { password: rawPassword, ...safeData } = data;
    const normalizedEmail = safeData.email.trim().toLowerCase();

    if (!authToken) {
      notify(
        'Sesi login Anda perlu diperbarui. Silakan keluar dan masuk ulang untuk menyimpan akun admin ke database.',
        'error'
      );
      return '';
    }

    try {
      const res = await fetch('/api/admin-users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          id: newId,
          name: safeData.name,
          email: normalizedEmail,
          role: safeData.role,
          status: safeData.status || 'active',
          ...(rawPassword ? { password: rawPassword } : {}),
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(
          result.error ||
            (res.status === 401
              ? 'Sesi otorisasi berakhir. Silakan login ulang untuk menambah admin.'
              : 'Gagal menyimpan akun admin ke server.'),
          'error'
        );
        return '';
      }

      const createdUser: AdminUser = result.user || {
        ...safeData,
        email: normalizedEmail,
        id: newId,
        status: safeData.status || 'active',
        created_at: now,
      };
      setAdminUsers((prev) =>
        prev.some((u) => u.id === createdUser.id) ? prev : [createdUser, ...prev]
      );
      notify(`Admin baru "${createdUser.name}" (${normalizedEmail}) berhasil disimpan!`, 'success');
      return createdUser.id;
    } catch {
      notify('Gagal menghubungi server saat menyimpan akun admin.', 'error');
      return '';
    }
  };

  const updateAdminUser = async (id: string, data: Partial<AdminUser>): Promise<boolean> => {
    const { password: rawPassword, ...safeData } = data;
    const target = adminUsers.find((u) => u.id === id);
    const targetEmail = (safeData.email || target?.email || '').trim().toLowerCase();

    if (!authToken) {
      notify(
        'Sesi login Anda perlu diperbarui. Silakan keluar dan masuk ulang untuk memperbarui akun admin.',
        'error'
      );
      return false;
    }

    try {
      const res = await fetch(`/api/admin-users/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          ...safeData,
          ...(targetEmail ? { email: targetEmail } : {}),
          ...(rawPassword ? { password: rawPassword } : {}),
        }),
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(
          result.error ||
            (res.status === 401
              ? 'Sesi otorisasi berakhir. Silakan login ulang untuk memperbarui admin.'
              : 'Gagal memperbarui akun admin.'),
          'error'
        );
        return false;
      }

      const updatedUser: AdminUser | undefined = result.user;
      setAdminUsers((prev) =>
        prev.map((item) =>
          item.id === id ? (updatedUser ? updatedUser : { ...item, ...safeData }) : item
        )
      );
      notify('Data akun admin berhasil diperbarui di database!', 'success');
      return true;
    } catch {
      notify('Gagal menghubungi server saat memperbarui akun admin.', 'error');
      return false;
    }
  };

  const deleteAdminUser = async (id: string): Promise<boolean> => {
    if (adminUsers.length <= 1) {
      notify('Tidak dapat menghapus admin terakhir. Minimal harus ada 1 akun admin aktif.', 'error');
      return false;
    }
    const target = adminUsers.find((u) => u.id === id);
    if (currentUser && currentUser.id === id) {
      notify('Tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.', 'error');
      return false;
    }
    if (!authToken) {
      notify(
        'Sesi login Anda perlu diperbarui. Silakan keluar dan masuk ulang untuk menghapus akun admin.',
        'error'
      );
      return false;
    }

    try {
      const res = await fetch(`/api/admin-users/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      const result = await res.json().catch(() => ({}));
      if (!res.ok) {
        notify(result.error || 'Gagal menghapus akun admin.', 'error');
        return false;
      }

      setAdminUsers((prev) => prev.filter((item) => item.id !== id));
      notify(`Akun admin ${target?.name || ''} berhasil dihapus.`, 'info');
      return true;
    } catch {
      notify('Gagal menghubungi server saat menghapus akun admin.', 'error');
      return false;
    }
  };

  const login = async (
    email: string,
    pass: string
  ): Promise<{ success: boolean; error?: string }> => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !pass) {
      return {
        success: false,
        error: 'Email dan kata sandi wajib diketik terlebih dahulu.',
      };
    }

    const matchingAdmin = adminUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (matchingAdmin && matchingAdmin.status === 'inactive') {
      return {
        success: false,
        error: 'Akun admin ini berstatus non-aktif. Hubungi Super Admin GPC untuk pengaktifan.',
      };
    }

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password: pass }),
      });

      const result = await response.json().catch(() => null);
      if (response.ok && result?.success) {
        if (result.token) {
          setInMemoryAuthToken(result.token);
          setAuthToken(result.token);
        }

        const serverUser: AdminUser | null = result.user || null;
        const matched = serverUser || matchingAdmin;
        const sessionUser: AdminUser = matched
          ? {
              id: matched.id,
              email: matched.email,
              name: matched.name,
              role: matched.role,
              status: matched.status,
            }
          : {
              id: 'gpc-master-admin-01',
              email: normalizedEmail,
              role: 'superadmin',
              name: 'Bapak Iryanto',
            };

        setCurrentUser(sessionUser);
        notify(`Selamat datang, ${sessionUser.name}! Sesi berhasil dibuka.`, 'success');
        return { success: true };
      }

      return {
        success: false,
        error:
          result?.error ||
          (response.status === 404
            ? 'Endpoint login server tidak ditemukan (404).'
            : 'Email atau kata sandi tidak sesuai.'),
      };
    } catch {
      return {
        success: false,
        error: 'Gagal menghubungi server autentikasi. Coba lagi.',
      };
    }
  };

  const logout = () => {
    const token = getInMemoryAuthToken() || authToken;
    if (token) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
      setInMemoryAuthToken(null);
      setAuthToken(null);
    }
    setCurrentUser(null);
    notify('Anda telah keluar dari sesi Admin GPC.', 'info');
  };

  const resetToInitialData = () => {
    setCompanyProfile(INITIAL_COMPANY_PROFILE);
    setProjects(INITIAL_PROJECTS);
    setServices(INITIAL_SERVICES);
    setReports(INITIAL_REPORTS);
    setMediaImages(INITIAL_MEDIA_IMAGES);
    setAdminUsers(INITIAL_ADMIN_USERS);
    if (getInMemoryAuthToken()) {
      void updateCompanyProfile(INITIAL_COMPANY_PROFILE);
    }
    notify('Semua data berhasil dikembalikan ke standar awal PT GPC.', 'info');
  };

  return (
    <DataContext.Provider
      value={{
        companyProfile,
        projects,
        services,
        reports,
        mediaImages,
        adminUsers,
        currentUser,
        isLiveSupabase,
        databaseMode,
        notification,
        notify,
        updateCompanyProfile,
        addProject,
        updateProject,
        deleteProject,
        deleteProjectImage,
        addProjectImage,
        setProjectCoverImage,
        addReport,
        updateReport,
        deleteReport,
        addMediaImage,
        deleteMediaImage,
        addAdminUser,
        updateAdminUser,
        deleteAdminUser,
        addService,
        updateService,
        deleteService,
        login,
        logout,
        resetToInitialData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
