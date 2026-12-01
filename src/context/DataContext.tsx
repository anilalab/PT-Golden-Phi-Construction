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
import { getSupabaseClient, getSupabaseConfig } from '../lib/supabaseClient';
import { idbGet, idbSet } from '../utils/localDb';
import { offloadProjectImagesToServer, uploadBase64ToServer } from '../utils/imageUploadService';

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

const STORAGE_KEYS = {
  PROFILE: 'gpc_company_profile',
  PROJECTS: 'gpc_projects',
  SERVICES: 'gpc_services',
  REPORTS: 'gpc_reports',
  MEDIA: 'gpc_media_images',
  ADMINS: 'gpc_admin_users',
  USER: 'gpc_current_user',
};

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notification, setNotification] = useState<NotificationState | null>(null);
  const [isLiveSupabase, setIsLiveSupabase] = useState<boolean>(false);
  const [databaseMode, setDatabaseMode] = useState<'neon' | 'local'>('local');

  // Initialize state with local storage or defaults
  const [companyProfile, setCompanyProfile] = useState<CompanyProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...INITIAL_COMPANY_PROFILE,
          ...parsed,
          history: INITIAL_COMPANY_PROFILE.history,
          vision: INITIAL_COMPANY_PROFILE.vision,
          mission: INITIAL_COMPANY_PROFILE.mission,
          why_us: INITIAL_COMPANY_PROFILE.why_us,
          core_values: INITIAL_COMPANY_PROFILE.why_us,
          clients: INITIAL_COMPANY_PROFILE.clients,
        };
      }
      return INITIAL_COMPANY_PROFILE;
    } catch {
      return INITIAL_COMPANY_PROFILE;
    }
  });

  const hasLocalProjectsOnBoot = useRef<boolean>(false);

  const [projects, setProjects] = useState<Project[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROJECTS);
      if (saved) {
        const parsed: Project[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          hasLocalProjectsOnBoot.current = true;
          return parsed.map((p) => {
            const cleanGallery = Array.from(new Set((p.gallery_images || []).filter(Boolean)));
            const finalGallery =
              cleanGallery.length > 0
                ? cleanGallery
                : p.cover_image
                ? [p.cover_image]
                : [];
            return {
              ...p,
              gallery_images: finalGallery,
            };
          });
        }
      }
      return INITIAL_PROJECTS;
    } catch {
      return INITIAL_PROJECTS;
    }
  });

  const [services, setServices] = useState<ServiceItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SERVICES);
      return saved ? JSON.parse(saved) : INITIAL_SERVICES;
    } catch {
      return INITIAL_SERVICES;
    }
  });

  const [reports, setReports] = useState<Report[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REPORTS);
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
    } catch {
      return INITIAL_REPORTS;
    }
  });

  const [mediaImages, setMediaImages] = useState<MediaImage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEDIA);
      return saved ? JSON.parse(saved) : INITIAL_MEDIA_IMAGES;
    } catch {
      return INITIAL_MEDIA_IMAGES;
    }
  });

  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADMINS);
      if (saved) {
        const parsed: AdminUser[] = JSON.parse(saved);
        return parsed.map((u) => {
          const { password: _removedPassword, ...rest } = u;
          return rest.name === 'Ir. Hendra Pratama' ||
            rest.name === 'Ir. Hendra Pratama (Direktur Utama)'
            ? { ...rest, name: 'Bapak Iryanto' }
            : rest;
        });
      }
      return INITIAL_ADMIN_USERS;
    } catch {
      return INITIAL_ADMIN_USERS;
    }
  });

  // In-memory session Bearer token (never persisted to localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);

  const [currentUser, setCurrentUser] = useState<AdminUser | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      if (saved) {
        const parsed: AdminUser = JSON.parse(saved);
        if (
          parsed.name === 'Ir. Hendra Pratama' ||
          parsed.name === 'Ir. Hendra Pratama (Direktur Utama)'
        ) {
          return { ...parsed, name: 'Bapak Iryanto' };
        }
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  });

  // Live refs to prevent stale closures during multi-file uploads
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

  // Persist to IndexedDB (unlimited capacity) AND LocalStorage (lightweight cache)
  useEffect(() => {
    idbSet(STORAGE_KEYS.PROFILE, companyProfile);
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(companyProfile));
    } catch (e) {
      console.warn('Storage quota error', e);
    }
  }, [companyProfile]);

  useEffect(() => {
    idbSet(STORAGE_KEYS.PROJECTS, projects);
    try {
      localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(projects));
    } catch (e) {
      console.warn('Storage quota error (using IndexedDB + Server)', e);
    }
  }, [projects]);

  useEffect(() => {
    idbSet(STORAGE_KEYS.SERVICES, services);
    try {
      localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    } catch (e) {
      console.warn('Storage quota error', e);
    }
  }, [services]);

  useEffect(() => {
    idbSet(STORAGE_KEYS.REPORTS, reports);
    try {
      localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(reports));
    } catch (e) {
      console.warn('Storage quota error', e);
    }
  }, [reports]);

  useEffect(() => {
    idbSet(STORAGE_KEYS.MEDIA, mediaImages);
    try {
      localStorage.setItem(STORAGE_KEYS.MEDIA, JSON.stringify(mediaImages));
    } catch (e) {
      console.warn('Storage quota error (using IndexedDB + Server)', e);
    }
  }, [mediaImages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(adminUsers));
    } catch (e) {
      console.warn('Storage quota error', e);
    }
  }, [adminUsers]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(STORAGE_KEYS.USER);
    }
  }, [currentUser]);

  // Helper: offload any base64 images inside projects/media/reports to server /uploads/ files
  const migrateBase64AndSyncToServer = async (
    sourceProjects: Project[],
    sourceMedia: MediaImage[],
    sourceReports: Report[] = reportsRef.current
  ) => {
    let changedProjects = false;
    const offloadedProjects: Project[] = [];
    for (const p of sourceProjects) {
      const hasBase64 =
        p.cover_image?.startsWith('data:image/') ||
        p.before_image?.startsWith('data:image/') ||
        p.progress_image?.startsWith('data:image/') ||
        p.after_image?.startsWith('data:image/') ||
        (p.gallery_images || []).some((g) => g?.startsWith('data:image/'));

      if (hasBase64) {
        const cleaned = await offloadProjectImagesToServer(p);
        offloadedProjects.push(cleaned);
        changedProjects = true;
      } else {
        offloadedProjects.push(p);
      }
    }

    let changedMedia = false;
    const offloadedMedia: MediaImage[] = [];
    for (const m of sourceMedia) {
      if (m.url?.startsWith('data:image/')) {
        const url = await uploadBase64ToServer(m.url, m.name);
        if (url !== m.url) changedMedia = true;
        offloadedMedia.push({ ...m, url });
      } else {
        offloadedMedia.push(m);
      }
    }

    let changedReports = false;
    const offloadedReports: Report[] = [];
    for (const r of sourceReports) {
      if (r.images?.some((img) => img?.startsWith('data:image/'))) {
        const nextImgs: string[] = [];
        for (let i = 0; i < r.images.length; i++) {
          const img = r.images[i];
          if (img?.startsWith('data:image/')) {
            const url = await uploadBase64ToServer(img, `${r.id}-img-${i + 1}`);
            if (url !== img) changedReports = true;
            nextImgs.push(url);
          } else if (img) {
            nextImgs.push(img);
          }
        }
        offloadedReports.push({ ...r, images: nextImgs });
      } else {
        offloadedReports.push(r);
      }
    }

    if (changedProjects) {
      projectsRef.current = offloadedProjects;
      setProjects(offloadedProjects);
    }
    if (changedMedia) {
      mediaRef.current = offloadedMedia;
      setMediaImages(offloadedMedia);
    }
    if (changedReports) {
      reportsRef.current = offloadedReports;
      setReports(offloadedReports);
    }

    // Push full current data to server so public web & other devices stay in sync
    try {
      await fetch('/api/projects/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects: offloadedProjects }),
      });
      await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ media: offloadedMedia }),
      });
      if (changedReports) {
        await fetch('/api/reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reports: offloadedReports }),
        });
      }
    } catch (err) {
      console.warn('Server sync warning:', err);
    }
  };

  // Hydrate from IndexedDB & Server + Real-Time WebSocket synchronization
  useEffect(() => {
    let isMounted = true;
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const getLatestUpdateMs = (items: Array<{ updated_at?: string; created_at?: string }>) => {
      let maxMs = 0;
      for (const item of items) {
        const ts = Date.parse(item.updated_at || item.created_at || '');
        if (!Number.isNaN(ts) && ts > maxMs) maxMs = ts;
      }
      return maxMs;
    };

    const bootstrapPersistence = async () => {
      // 1. Recover from IndexedDB if missing in localStorage OR newer (e.g. if localStorage hit 5MB quota earlier)
      const [idbProjects, idbMedia, idbReports, idbServices] = await Promise.all([
        idbGet<Project[]>(STORAGE_KEYS.PROJECTS),
        idbGet<MediaImage[]>(STORAGE_KEYS.MEDIA),
        idbGet<Report[]>(STORAGE_KEYS.REPORTS),
        idbGet<ServiceItem[]>(STORAGE_KEYS.SERVICES),
      ]);

      if (!isMounted) return;

      if (idbProjects && idbProjects.length > 0) {
        const idbNewer = getLatestUpdateMs(idbProjects) > getLatestUpdateMs(projectsRef.current);
        if (!hasLocalProjectsOnBoot.current || idbNewer) {
          projectsRef.current = idbProjects;
          setProjects(idbProjects);
          hasLocalProjectsOnBoot.current = true;
        }
      }
      if (idbMedia && idbMedia.length > 0 && (!localStorage.getItem(STORAGE_KEYS.MEDIA) || idbMedia.length > mediaRef.current.length)) {
        mediaRef.current = idbMedia;
        setMediaImages(idbMedia);
      }
      if (idbReports && idbReports.length > 0 && (!localStorage.getItem(STORAGE_KEYS.REPORTS) || getLatestUpdateMs(idbReports) > getLatestUpdateMs(reportsRef.current))) {
        reportsRef.current = idbReports;
        setReports(idbReports);
      }
      if (idbServices && idbServices.length > 0 && !localStorage.getItem(STORAGE_KEYS.SERVICES)) {
        servicesRef.current = idbServices;
        setServices(idbServices);
      }

      // 2. Fetch server state
      try {
        const res = await fetch('/api/all-data');
        if (res.ok && isMounted) {
          const serverData = await res.json();
          if (serverData.databaseMode === 'neon' || serverData.databaseMode === 'local') {
            setDatabaseMode(serverData.databaseMode);
          }

          if (Array.isArray(serverData.adminUsers) && serverData.adminUsers.length > 0) {
            const sanitizedAdmins: AdminUser[] = serverData.adminUsers.map((u: AdminUser) => {
              const { password: _removed, ...rest } = u;
              return rest.name === 'Ir. Hendra Pratama' ||
                rest.name === 'Ir. Hendra Pratama (Direktur Utama)'
                ? { ...rest, name: 'Bapak Iryanto' }
                : rest;
            });
            setAdminUsers(sanitizedAdmins);
          }

          if (serverData.hasAdminSync && Array.isArray(serverData.projects) && serverData.projects.length > 0) {
            // Check if local still has un-uploaded base64 images; if not, accept authoritative server state
            const localHasBase64 =
              projectsRef.current.some(
                (p) =>
                  p.cover_image?.startsWith('data:image/') ||
                  p.before_image?.startsWith('data:image/') ||
                  p.progress_image?.startsWith('data:image/') ||
                  p.after_image?.startsWith('data:image/') ||
                  (p.gallery_images || []).some((g) => g?.startsWith('data:image/'))
              ) ||
              mediaRef.current.some((m) => m.url?.startsWith('data:image/')) ||
              reportsRef.current.some((r) => r.images?.some((img) => img?.startsWith('data:image/')));

            if (localHasBase64) {
              await migrateBase64AndSyncToServer(projectsRef.current, mediaRef.current, reportsRef.current);
            } else {
              projectsRef.current = serverData.projects;
              setProjects(serverData.projects);
              if (Array.isArray(serverData.media) && serverData.media.length > 0) {
                mediaRef.current = serverData.media;
                setMediaImages(serverData.media);
              }
            }
          } else if (hasLocalProjectsOnBoot.current) {
            // Browser holds the user's real local projects; migrate base64 & upload to server!
            await migrateBase64AndSyncToServer(projectsRef.current, mediaRef.current, reportsRef.current);
          } else if (Array.isArray(serverData.projects) && serverData.projects.length > 0) {
            projectsRef.current = serverData.projects;
            setProjects(serverData.projects);
          }

          if (Array.isArray(serverData.services) && serverData.services.length > 0) {
            servicesRef.current = serverData.services;
            setServices(serverData.services);
          } else if (servicesRef.current.length > 0) {
            fetch('/api/services', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ services: servicesRef.current }),
            }).catch(() => {});
          }

          if (Array.isArray(serverData.reports) && serverData.reports.length > 0) {
            reportsRef.current = serverData.reports;
            setReports(serverData.reports);
          } else if (reportsRef.current.length > 0) {
            fetch('/api/reports', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ reports: reportsRef.current }),
            }).catch(() => {});
          }

          if (serverData.profile) {
            setCompanyProfile((prev) => ({ ...prev, ...serverData.profile }));
          } else {
            fetch('/api/company-profile', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(companyProfile),
            }).catch(() => {});
          }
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
        if (serverData.databaseMode === 'neon' || serverData.databaseMode === 'local') {
          setDatabaseMode(serverData.databaseMode);
        }
        if (serverData.hasAdminSync && Array.isArray(serverData.projects) && serverData.projects.length > 0) {
          projectsRef.current = serverData.projects;
          setProjects(serverData.projects);
        }
        if (Array.isArray(serverData.media) && serverData.media.length > 0) {
          mediaRef.current = serverData.media;
          setMediaImages(serverData.media);
        }
        if (Array.isArray(serverData.services) && serverData.services.length > 0) {
          servicesRef.current = serverData.services;
          setServices(serverData.services);
        }
        if (Array.isArray(serverData.reports) && serverData.reports.length > 0) {
          reportsRef.current = serverData.reports;
          setReports(serverData.reports);
        }
        if (serverData.profile) {
          setCompanyProfile((prev) => ({ ...prev, ...serverData.profile }));
        }
        if (Array.isArray(serverData.adminUsers) && serverData.adminUsers.length > 0) {
          setAdminUsers(serverData.adminUsers);
        }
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
              if (msg.databaseMode === 'neon' || msg.databaseMode === 'local') {
                setDatabaseMode(msg.databaseMode);
              }
              if (Array.isArray(msg.adminUsers) && msg.adminUsers.length > 0) {
                setAdminUsers(msg.adminUsers);
              }
            } else if (msg.type === 'projects:updated' && Array.isArray(msg.projects)) {
              projectsRef.current = msg.projects;
              setProjects(msg.projects);
            } else if (msg.type === 'media:updated' && Array.isArray(msg.media)) {
              mediaRef.current = msg.media;
              setMediaImages(msg.media);
            } else if (msg.type === 'profile:updated' && msg.profile) {
              setCompanyProfile((prev) => ({ ...prev, ...msg.profile }));
            } else if (msg.type === 'services:updated' && Array.isArray(msg.services)) {
              servicesRef.current = msg.services;
              setServices(msg.services);
            } else if (msg.type === 'reports:updated' && Array.isArray(msg.reports)) {
              reportsRef.current = msg.reports;
              setReports(msg.reports);
            } else if (msg.type === 'adminUsers:updated' && Array.isArray(msg.adminUsers)) {
              setAdminUsers(msg.adminUsers);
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

    bootstrapPersistence();
    connectWebSocket();
    pollTimer = setInterval(pollServerData, 15000);

    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pollTimer) clearInterval(pollTimer);
      if (ws) ws.close();
    };
  }, []);

  // Sync cross-tab changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === STORAGE_KEYS.PROFILE && e.newValue) {
        setCompanyProfile(JSON.parse(e.newValue));
      }
      if (e.key === STORAGE_KEYS.PROJECTS && e.newValue) {
        const parsed = JSON.parse(e.newValue);
        projectsRef.current = parsed;
        setProjects(parsed);
      }
      if (e.key === STORAGE_KEYS.SERVICES && e.newValue) {
        const parsed = JSON.parse(e.newValue);
        servicesRef.current = parsed;
        setServices(parsed);
      }
      if (e.key === STORAGE_KEYS.REPORTS && e.newValue) {
        const parsed = JSON.parse(e.newValue);
        reportsRef.current = parsed;
        setReports(parsed);
      }
      if (e.key === STORAGE_KEYS.MEDIA && e.newValue) {
        const parsed = JSON.parse(e.newValue);
        mediaRef.current = parsed;
        setMediaImages(parsed);
      }
      if (e.key === STORAGE_KEYS.ADMINS && e.newValue) {
        setAdminUsers(JSON.parse(e.newValue));
      }
      if (e.key === STORAGE_KEYS.USER) {
        setCurrentUser(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Supabase check and live sync
  useEffect(() => {
    const { isConfigured } = getSupabaseConfig();
    setIsLiveSupabase(isConfigured);
    const client = getSupabaseClient();

    if (client && isConfigured) {
      client.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setCurrentUser({
            id: session.user.id,
            email: session.user.email || 'admin@goldenphi.com',
            role: 'admin',
            name: session.user.user_metadata?.full_name || 'Admin GPC',
          });
        }
      });
    }
  }, []);

  // Actions
  const updateCompanyProfile = async (data: Partial<CompanyProfile>): Promise<boolean> => {
    try {
      const updated: CompanyProfile = {
        ...companyProfile,
        ...data,
        last_updated: new Date().toISOString().split('T')[0],
      };
      setCompanyProfile(updated);

      fetch('/api/company-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      }).catch(() => {});

      const client = getSupabaseClient();
      if (client && isLiveSupabase) {
        await client.from('company_profile').update({
          name: updated.name,
          tagline: updated.tagline,
          short_desc: updated.short_desc,
          history: updated.history,
          vision: updated.vision,
          mission: updated.mission,
          address: updated.address,
          email: updated.email,
          phone: updated.phone,
          whatsapp: updated.whatsapp,
          legalities: updated.legalities,
          socials: updated.socials,
          footer_copyright: updated.footer_copyright,
          updated_at: new Date().toISOString(),
        }).match({ name: updated.name });
      }

      notify('Profil perusahaan berhasil diperbarui secara real-time!', 'success');
      return true;
    } catch (err) {
      console.error(err);
      notify('Gagal memperbarui profil perusahaan', 'error');
      return false;
    }
  };

  const syncProjectsToServer = async (nextProjects: Project[]) => {
    try {
      await fetch('/api/projects/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projects: nextProjects }),
      });
    } catch (err) {
      console.warn('Gagal menyinkronkan proyek ke server:', err);
    }
  };

  const syncMediaToServer = async (nextMedia: MediaImage[]) => {
    try {
      await fetch('/api/media', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ media: nextMedia }),
      });
    } catch (err) {
      console.warn('Gagal menyinkronkan media ke server:', err);
    }
  };

  const addProject = async (
    data: Omit<Project, 'id' | 'created_at' | 'updated_at'>
  ): Promise<string> => {
    const newId = 'gpc-prj-' + Date.now();
    const now = new Date().toISOString();

    const cleanGallery = (data.gallery_images || []).filter((img) => img !== data.cover_image);
    const finalGallery = data.cover_image ? [data.cover_image, ...cleanGallery] : (data.gallery_images || []);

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

    await syncProjectsToServer(nextProjects);

    const client = getSupabaseClient();
    if (client && isLiveSupabase) {
      try {
        await client.from('projects').insert([newProject]);
      } catch (e) {
        console.warn('Supabase sync warning:', e);
      }
    }

    notify(`Proyek "${data.title}" berhasil ditambahkan dan tersimpan permanen!`, 'success');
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
    projectsRef.current = nextProjects;
    setProjects(nextProjects);

    await syncProjectsToServer(nextProjects);

    const client = getSupabaseClient();
    if (client && isLiveSupabase) {
      try {
        await client.from('projects').update({ ...updatedProject, updated_at: now }).match({ id });
      } catch (e) {
        console.warn('Supabase sync warning:', e);
      }
    }

    notify('Data & foto proyek berhasil diperbarui secara real-time!', 'success');
    return true;
  };

  const deleteProject = async (id: string): Promise<boolean> => {
    const nextProjects = projectsRef.current.filter((item) => item.id !== id);
    projectsRef.current = nextProjects;
    setProjects(nextProjects);

    await syncProjectsToServer(nextProjects);

    const client = getSupabaseClient();
    if (client && isLiveSupabase) {
      try {
        await client.from('projects').delete().match({ id });
      } catch (e) {
        console.warn('Supabase sync warning:', e);
      }
    }
    notify('Proyek berhasil dihapus', 'info');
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
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    await syncProjectsToServer(nextProjects);
    notify('Foto berhasil dihapus dari proyek.', 'info');
    return true;
  };

  const addProjectImage = async (projectId: string, imageUrl: string): Promise<boolean> => {
    const safeUrl = imageUrl.startsWith('data:image/')
      ? await uploadBase64ToServer(imageUrl, `${projectId}-photo`)
      : imageUrl;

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

    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    await syncProjectsToServer(nextProjects);
    notify('Foto berhasil ditambahkan dan tersimpan permanen!', 'success');
    return true;
  };

  const setProjectCoverImage = async (projectId: string, imageUrl: string): Promise<boolean> => {
    const safeUrl = imageUrl.startsWith('data:image/')
      ? await uploadBase64ToServer(imageUrl, `${projectId}-cover`)
      : imageUrl;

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
    projectsRef.current = nextProjects;
    setProjects(nextProjects);
    await syncProjectsToServer(nextProjects);
    notify('Foto sampul berhasil dijadikan Slide #1 proyek.', 'success');
    return true;
  };

  const offloadReportImages = async (imgs?: string[], idPrefix = 'report') => {
    if (!imgs || imgs.length === 0) return imgs || [];
    const res: string[] = [];
    for (let i = 0; i < imgs.length; i++) {
      const img = imgs[i];
      if (!img) continue;
      if (img.startsWith('data:image/')) {
        res.push(await uploadBase64ToServer(img, `${idPrefix}-${i + 1}`));
      } else {
        res.push(img);
      }
    }
    return res;
  };

  const addReport = async (
    data: Omit<Report, 'id' | 'created_at' | 'updated_at'>
  ): Promise<string> => {
    const newId = 'rep-' + Date.now();
    const now = new Date().toISOString();
    const cleanImages = await offloadReportImages(data.images, newId);
    const newReport: Report = {
      ...data,
      images: cleanImages,
      id: newId,
      created_at: now,
      updated_at: now,
    };
    const nextReports = [newReport, ...reportsRef.current];
    reportsRef.current = nextReports;
    setReports(nextReports);
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reports: nextReports }),
    }).catch(() => {});
    notify(`Laporan bulanan "${data.title}" (${data.period}) berhasil diterbitkan!`, 'success');
    return newId;
  };

  const updateReport = async (id: string, data: Partial<Report>): Promise<boolean> => {
    const now = new Date().toISOString();
    const cleanImages = data.images ? await offloadReportImages(data.images, id) : undefined;
    const nextReports = reportsRef.current.map((item) =>
      item.id === id
        ? { ...item, ...data, ...(cleanImages !== undefined ? { images: cleanImages } : {}), updated_at: now }
        : item
    );
    reportsRef.current = nextReports;
    setReports(nextReports);
    await fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reports: nextReports }),
    }).catch(() => {});
    notify('Laporan berhasil diperbarui!', 'success');
    return true;
  };

  const deleteReport = async (id: string): Promise<boolean> => {
    const nextReports = reportsRef.current.filter((item) => item.id !== id);
    reportsRef.current = nextReports;
    setReports(nextReports);
    fetch('/api/reports', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reports: nextReports }),
    }).catch(() => {});
    notify('Laporan berhasil dihapus', 'info');
    return true;
  };

  const addMediaImage = async (
    data: Omit<MediaImage, 'id' | 'uploaded_at'>
  ): Promise<string> => {
    const newId = 'img-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const safeUrl = data.url.startsWith('data:image/')
      ? await uploadBase64ToServer(data.url, data.name)
      : data.url;
    const newMedia: MediaImage = {
      ...data,
      url: safeUrl,
      id: newId,
      uploaded_at: new Date().toISOString().split('T')[0],
      size_kb: data.size_kb || Math.floor(Math.random() * 300 + 200),
    };
    const nextMedia = [newMedia, ...mediaRef.current];
    mediaRef.current = nextMedia;
    setMediaImages(nextMedia);
    await syncMediaToServer(nextMedia);
    notify(`Foto "${data.name}" berhasil disimpan permanen!`, 'success');
    return newId;
  };

  const deleteMediaImage = async (id: string): Promise<boolean> => {
    const nextMedia = mediaRef.current.filter((img) => img.id !== id);
    mediaRef.current = nextMedia;
    setMediaImages(nextMedia);
    await syncMediaToServer(nextMedia);
    notify('Foto berhasil dihapus dari sistem.', 'info');
    return true;
  };

  const addService = async (data: Omit<ServiceItem, 'id'>): Promise<string> => {
    const newId = 'srv-' + Date.now();
    const newService: ServiceItem = {
      ...data,
      id: newId,
    };
    const nextServices = [...servicesRef.current, newService];
    servicesRef.current = nextServices;
    setServices(nextServices);
    fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ services: nextServices }),
    }).catch(() => {});
    notify(`Layanan "${data.title}" berhasil ditambahkan!`, 'success');
    return newId;
  };

  const updateService = async (id: string, data: Partial<ServiceItem>): Promise<boolean> => {
    const nextServices = servicesRef.current.map((item) =>
      item.id === id ? { ...item, ...data } : item
    );
    servicesRef.current = nextServices;
    setServices(nextServices);
    fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ services: nextServices }),
    }).catch(() => {});
    notify('Layanan berhasil diperbarui!', 'success');
    return true;
  };

  const deleteService = async (id: string): Promise<boolean> => {
    const nextServices = servicesRef.current.filter((item) => item.id !== id);
    servicesRef.current = nextServices;
    setServices(nextServices);
    fetch('/api/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ services: nextServices }),
    }).catch(() => {});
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

    // 1. Try Supabase Auth if configured (fall through to server/Neon auth if it fails)
    const client = getSupabaseClient();
    if (client && isLiveSupabase) {
      try {
        const { data } = await client.auth.signInWithPassword({
          email: normalizedEmail,
          password: pass,
        });
        if (data?.user) {
          const userObj: AdminUser = {
            id: data.user.id,
            email: data.user.email || normalizedEmail,
            role: 'admin',
            name: data.user.user_metadata?.full_name || 'Admin GPC',
          };
          setCurrentUser(userObj);
          notify('Login berhasil! Selamat datang di Dashboard GPC.', 'success');
          return { success: true };
        }
      } catch {
        // Fall through to server / Neon authentication
      }
    }

    // 2. Check status in registered adminUsers (block inactive accounts)
    const matchingAdmin = adminUsers.find(
      (u) => u.email.toLowerCase() === normalizedEmail
    );

    if (matchingAdmin && matchingAdmin.status === 'inactive') {
      return {
        success: false,
        error: 'Akun admin ini berstatus non-aktif. Hubungi Super Admin GPC untuk pengaktifan.',
      };
    }

    // 3. Verify credentials strictly on the server (scrypt hash verification + Neon DB)
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, password: pass }),
      });

      const result = await response.json().catch(() => null);
      if (response.ok && result?.success) {
        if (result.token) {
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
    const client = getSupabaseClient();
    if (client && isLiveSupabase) {
      client.auth.signOut().catch(() => {});
    }
    if (authToken) {
      fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${authToken}` },
      }).catch(() => {});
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
