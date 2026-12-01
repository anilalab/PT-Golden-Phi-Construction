import 'dotenv/config';
import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import {
  isNeonConfigured,
  isNeonConnected,
  initNeonDatabase,
  loadAllFromNeon,
  replaceProjectsInNeon,
  saveProfileToNeon,
  replaceServicesInNeon,
  replaceReportsInNeon,
  replaceMediaInNeon,
  insertCommentToNeon,
  deleteCommentFromNeon,
  likeCommentInNeon,
  saveSyncMetaToNeon,
  saveUploadedImageToNeon,
  getUploadedImageFromNeon,
  upsertAdminUserInNeon,
  setAdminPasswordHashInNeon,
  deleteAdminUserFromNeon,
  seedInitialAdminUsersInNeon,
  seedUploadedFilesFromDiskToNeon,
} from './neonDb.ts';
import type { NeonAdminUserRow } from './neonDb.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const server = http.createServer(app);
const wss = new WebSocketServer({ server });

// Data storage paths (local cache / fallback when DATABASE_URL is not set)
const DATA_DIR = path.resolve(__dirname, 'data');
const COMMENTS_FILE = path.join(DATA_DIR, 'comments.json');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const PROFILE_FILE = path.join(DATA_DIR, 'company_profile.json');
const SERVICES_FILE = path.join(DATA_DIR, 'services.json');
const REPORTS_FILE = path.join(DATA_DIR, 'reports.json');
const MEDIA_FILE = path.join(DATA_DIR, 'media.json');
const AUTH_USERS_FILE = path.join(DATA_DIR, 'auth_users.json');
const ADMIN_USERS_FILE = path.join(DATA_DIR, 'admin_users.json');
const SYNC_META_FILE = path.join(DATA_DIR, 'sync_meta.json');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Server-side scrypt password verification & session tokens
const DEFAULT_ADMIN_HASH =
  '634f006d0a0fb7bfa4e04e9908a3b302:12fd866eced6e38a7f5f9ad64dfa1c5497e76a25796b3a12d7b0adabd1dec4e0cef2b688f7073ab15cde8f0131b7babb8a41a928c8b064f297b77e2c53a84612';
const MASTER_ADMIN_EMAILS = new Set([
  'admin@goldenphi.com',
  'goldenphiconstruction@gmail.com',
  'anilaesh14@gmail.com',
]);

const DEFAULT_ADMIN_USERS: NeonAdminUserRow[] = [
  {
    id: 'usr-01',
    name: 'Anila Esh',
    email: 'anilaesh14@gmail.com',
    role: 'superadmin',
    status: 'active',
    created_at: '2026-03-01',
  },
  {
    id: 'usr-02',
    name: 'Bapak Iryanto',
    email: 'admin@goldenphi.com',
    role: 'superadmin',
    status: 'active',
    created_at: '2026-01-10',
  },
  {
    id: 'usr-03',
    name: 'Manajemen GPC',
    email: 'goldenphiconstruction@gmail.com',
    role: 'admin',
    status: 'active',
    created_at: '2026-01-15',
  },
];

let customAuthHashes: Record<string, string> = {};
let adminUsersData: NeonAdminUserRow[] = [...DEFAULT_ADMIN_USERS];
const activeSessions = new Map<string, { email: string; expiresAt: number }>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function loadAuthHashes() {
  try {
    if (fs.existsSync(AUTH_USERS_FILE)) {
      customAuthHashes = JSON.parse(fs.readFileSync(AUTH_USERS_FILE, 'utf-8')) || {};
    }
  } catch {
    customAuthHashes = {};
  }
}

function saveAuthHashes() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(AUTH_USERS_FILE, JSON.stringify(customAuthHashes, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving auth hashes:', err);
  }
}

function hashPasswordScrypt(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordScrypt(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function verifyEnvPasscode(input: string, envPasscode: string): boolean {
  const digestA = crypto.createHash('sha256').update(input).digest();
  const digestB = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function getValidSession(req: express.Request): { email: string; expiresAt: number } | null {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const session = token ? activeSessions.get(token) : undefined;
  if (!session || Date.now() > session.expiresAt) {
    return null;
  }
  return session;
}

loadAuthHashes();

export interface CommentItem {
  id: string;
  targetId: string;
  authorName: string;
  authorRole: string;
  isOwner: boolean;
  content: string;
  rating?: number;
  createdAt: string;
  likes?: number;
}

const initialComments: CommentItem[] = [];

let comments: CommentItem[] = [];
let projects: any[] = [];
let companyProfile: any = null;
let servicesData: any[] = [];
let reportsData: any[] = [];
let mediaData: any[] = [];
let syncMeta: { hasAdminSync: boolean } = { hasAdminSync: false };

// Helper local file loaders & savers
function loadJsonFile(filePath: string, fallback: any) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.warn(`Error reading ${filePath}:`, err);
  }
  return fallback;
}

function saveJsonFile(filePath: string, data: any) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error(`Error saving ${filePath}:`, err);
  }
}

function loadAllDataFromDisk() {
  comments = loadJsonFile(COMMENTS_FILE, initialComments);
  projects = loadJsonFile(PROJECTS_FILE, []);
  companyProfile = loadJsonFile(PROFILE_FILE, null);
  servicesData = loadJsonFile(SERVICES_FILE, []);
  reportsData = loadJsonFile(REPORTS_FILE, []);
  mediaData = loadJsonFile(MEDIA_FILE, []);
  syncMeta = loadJsonFile(SYNC_META_FILE, { hasAdminSync: false });
  const diskAdmins = loadJsonFile(ADMIN_USERS_FILE, null);
  if (Array.isArray(diskAdmins) && diskAdmins.length > 0) {
    adminUsersData = diskAdmins;
  }
}

async function bootstrapStorage() {
  loadAllDataFromDisk();

  const connected = await initNeonDatabase();
  if (!connected) {
    if (isNeonConfigured()) {
      console.warn('[PT GPC] Neon DB connection failed; running with local JSON fallback.');
    } else {
      console.log('[PT GPC] DATABASE_URL not set; running with local JSON storage.');
    }
    return;
  }

  console.log('[PT GPC] Connected to Neon PostgreSQL database.');

  await seedInitialAdminUsersInNeon(adminUsersData, customAuthHashes);
  await seedUploadedFilesFromDiskToNeon(UPLOADS_DIR);

  const neonData = await loadAllFromNeon();
  if (!neonData) return;

  // Migrate local disk data to Neon if Neon tables are still empty, otherwise Neon is authoritative
  if (neonData.projects.length === 0 && projects.length > 0) {
    await replaceProjectsInNeon(projects);
  } else if (neonData.projects.length > 0) {
    projects = neonData.projects;
    saveJsonFile(PROJECTS_FILE, projects);
  }

  if (!neonData.profile && companyProfile) {
    await saveProfileToNeon(companyProfile);
  } else if (neonData.profile) {
    companyProfile = neonData.profile;
    saveJsonFile(PROFILE_FILE, companyProfile);
  }

  if (neonData.services.length === 0 && servicesData.length > 0) {
    await replaceServicesInNeon(servicesData);
  } else if (neonData.services.length > 0) {
    servicesData = neonData.services;
    saveJsonFile(SERVICES_FILE, servicesData);
  }

  if (neonData.reports.length === 0 && reportsData.length > 0) {
    await replaceReportsInNeon(reportsData);
  } else if (neonData.reports.length > 0) {
    reportsData = neonData.reports;
    saveJsonFile(REPORTS_FILE, reportsData);
  }

  if (neonData.media.length === 0 && mediaData.length > 0) {
    await replaceMediaInNeon(mediaData);
  } else if (neonData.media.length > 0) {
    mediaData = neonData.media;
    saveJsonFile(MEDIA_FILE, mediaData);
  }

  if (neonData.comments.length === 0 && comments.length > 0) {
    for (const c of comments) {
      await insertCommentToNeon(c);
    }
  } else if (neonData.comments.length > 0) {
    comments = neonData.comments;
    saveJsonFile(COMMENTS_FILE, comments);
  }

  if (!neonData.syncMeta.hasAdminSync && syncMeta.hasAdminSync) {
    await saveSyncMetaToNeon(syncMeta);
  } else {
    syncMeta = neonData.syncMeta;
    saveJsonFile(SYNC_META_FILE, syncMeta);
  }

  if (neonData.adminUsers.length > 0) {
    adminUsersData = neonData.adminUsers;
    saveJsonFile(ADMIN_USERS_FILE, adminUsersData);
  }
  customAuthHashes = { ...customAuthHashes, ...neonData.authHashes };
}

function markAdminSynced() {
  if (!syncMeta.hasAdminSync) {
    syncMeta.hasAdminSync = true;
    saveJsonFile(SYNC_META_FILE, syncMeta);
    void saveSyncMetaToNeon(syncMeta);
  }
}

function saveComments() {
  saveJsonFile(COMMENTS_FILE, comments);
}

function saveProjects() {
  saveJsonFile(PROJECTS_FILE, projects);
  void replaceProjectsInNeon(projects);
}

function saveProfile() {
  saveJsonFile(PROFILE_FILE, companyProfile);
  void saveProfileToNeon(companyProfile);
}

function saveServices() {
  saveJsonFile(SERVICES_FILE, servicesData);
  void replaceServicesInNeon(servicesData);
}

function saveReports() {
  saveJsonFile(REPORTS_FILE, reportsData);
  void replaceReportsInNeon(reportsData);
}

function saveMedia() {
  saveJsonFile(MEDIA_FILE, mediaData);
  void replaceMediaInNeon(mediaData);
}

function saveAdminUsersDisk() {
  saveJsonFile(ADMIN_USERS_FILE, adminUsersData);
}

// Track connected clients per target room
interface ClientMeta {
  ws: WebSocket;
  targetId: string;
}
const clients = new Set<ClientMeta>();

function broadcastToTarget(targetId: string, message: object) {
  const payload = JSON.stringify(message);
  for (const client of clients) {
    if (client.ws.readyState === WebSocket.OPEN) {
      if (client.targetId === targetId || client.targetId === 'all' || targetId === 'all') {
        client.ws.send(payload);
      }
    }
  }
}

function broadcastPresence(targetId: string) {
  let count = 0;
  for (const client of clients) {
    if (client.targetId === targetId || targetId === 'all') {
      count++;
    }
  }
  broadcastToTarget(targetId, {
    type: 'presence',
    targetId,
    activeViewers: Math.max(1, count),
  });
}

// WebSocket Event Handling
wss.on('connection', (ws: WebSocket) => {
  const clientMeta: ClientMeta = { ws, targetId: 'all' };
  clients.add(clientMeta);

  ws.on('message', (raw: string) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.type === 'join') {
        clientMeta.targetId = data.targetId || 'all';
        const filtered =
          clientMeta.targetId === 'all'
            ? comments
            : comments.filter((c) => c.targetId === clientMeta.targetId || c.targetId === 'all');
        ws.send(
          JSON.stringify({
            type: 'init',
            targetId: clientMeta.targetId,
            comments: filtered,
          })
        );
        ws.send(
          JSON.stringify({
            type: 'init:all',
            databaseMode: isNeonConnected() ? 'neon' : 'local',
            hasAdminSync: syncMeta.hasAdminSync,
            projects,
            profile: companyProfile,
            services: servicesData,
            reports: reportsData,
            media: mediaData,
            adminUsers: adminUsersData,
          })
        );
        broadcastPresence(clientMeta.targetId);
      } else if (data.type === 'projects:sync' && Array.isArray(data.projects)) {
        projects = data.projects;
        saveProjects();
        markAdminSynced();
        broadcastToTarget('all', {
          type: 'projects:updated',
          projects,
        });
      } else if (data.type === 'projects:save' && data.project) {
        const item = data.project;
        const idx = projects.findIndex((p) => p.id === item.id);
        if (idx >= 0) {
          projects[idx] = { ...projects[idx], ...item, updated_at: new Date().toISOString() };
        } else {
          projects.unshift({ ...item, updated_at: new Date().toISOString() });
        }
        saveProjects();
        markAdminSynced();
        broadcastToTarget('all', {
          type: 'projects:updated',
          projects,
        });
      } else if (data.type === 'profile:save' && data.profile) {
        companyProfile = data.profile;
        saveProfile();
        broadcastToTarget('all', {
          type: 'profile:updated',
          profile: companyProfile,
        });
      } else if (data.type === 'services:save' && Array.isArray(data.services)) {
        servicesData = data.services;
        saveServices();
        broadcastToTarget('all', {
          type: 'services:updated',
          services: servicesData,
        });
      } else if (data.type === 'reports:save' && Array.isArray(data.reports)) {
        reportsData = data.reports;
        saveReports();
        broadcastToTarget('all', {
          type: 'reports:updated',
          reports: reportsData,
        });
      } else if (data.type === 'media:save' && Array.isArray(data.media)) {
        mediaData = data.media;
        saveMedia();
        broadcastToTarget('all', {
          type: 'media:updated',
          media: mediaData,
        });
      } else if (data.type === 'comment:create') {
        const item: CommentItem = {
          id: `cmt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          targetId: data.targetId || 'global',
          authorName: (data.authorName || 'Tamu GPC').trim().slice(0, 50),
          authorRole: data.authorRole || 'Pengunjung',
          isOwner: Boolean(data.isOwner),
          content: (data.content || '').trim().slice(0, 1000),
          rating:
            typeof data.rating === 'number' ? Math.max(1, Math.min(5, data.rating)) : undefined,
          createdAt: new Date().toISOString(),
          likes: 0,
        };

        if (item.content) {
          comments.unshift(item);
          saveComments();
          void insertCommentToNeon(item);

          broadcastToTarget(item.targetId, {
            type: 'comment:created',
            targetId: item.targetId,
            comment: item,
          });
        }
      } else if (data.type === 'comment:delete') {
        const commentId = data.commentId;
        const targetId = data.targetId;
        const prevCount = comments.length;
        comments = comments.filter((c) => c.id !== commentId);
        if (comments.length !== prevCount) {
          saveComments();
          void deleteCommentFromNeon(String(commentId));
          broadcastToTarget(targetId || 'all', {
            type: 'comment:deleted',
            commentId,
            targetId,
          });
        }
      } else if (data.type === 'comment:like') {
        const commentId = data.commentId;
        const target = comments.find((c) => c.id === commentId);
        if (target) {
          target.likes = (target.likes || 0) + 1;
          saveComments();
          void likeCommentInNeon(String(commentId));
          broadcastToTarget(target.targetId, {
            type: 'comment:updated',
            targetId: target.targetId,
            comment: target,
          });
        }
      }
    } catch (err) {
      console.error('Error handling WebSocket message:', err);
    }
  });

  ws.on('close', () => {
    const prevTarget = clientMeta.targetId;
    clients.delete(clientMeta);
    if (prevTarget) {
      broadcastPresence(prevTarget);
    }
  });

  ws.on('error', (err) => {
    console.warn('WebSocket client error:', err);
  });
});

// Database health endpoint (never exposes secrets)
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    databaseMode: isNeonConnected() ? 'neon' : 'local',
    neonConfigured: isNeonConfigured(),
  });
});

// Real-Time REST Projects API
app.get('/api/projects', (_req, res) => {
  res.json({ projects });
});

app.post('/api/projects', (req, res) => {
  const newProject = req.body;
  if (!newProject || !newProject.title) {
    return res.status(400).json({ error: 'Nama proyek wajib diisi' });
  }
  const projectItem = {
    ...newProject,
    id: newProject.id || `gpc-prj-${Date.now()}`,
    created_at: newProject.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  const idx = projects.findIndex((p) => p.id === projectItem.id);
  if (idx >= 0) {
    projects[idx] = { ...projects[idx], ...projectItem };
  } else {
    projects.unshift(projectItem);
  }
  saveProjects();
  markAdminSynced();
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  res.status(201).json({ success: true, project: projectItem });
});

app.put('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  const updates = req.body;
  const idx = projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    const newPrj = {
      ...updates,
      id,
      created_at: updates.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    projects.unshift(newPrj);
    saveProjects();
    markAdminSynced();
    broadcastToTarget('all', { type: 'projects:updated', projects });
    return res.json({ success: true, project: newPrj });
  }
  projects[idx] = {
    ...projects[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  };
  saveProjects();
  markAdminSynced();
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  res.json({ success: true, project: projects[idx] });
});

app.delete('/api/projects/:id', (req, res) => {
  const { id } = req.params;
  projects = projects.filter((p) => p.id !== id);
  saveProjects();
  markAdminSynced();
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  res.json({ success: true });
});

app.post('/api/projects/sync', (req, res) => {
  const { projects: incomingProjects } = req.body;
  if (Array.isArray(incomingProjects)) {
    projects = incomingProjects;
    saveProjects();
    markAdminSynced();
    broadcastToTarget('all', {
      type: 'projects:updated',
      projects,
    });
    return res.json({ success: true, count: projects.length });
  }
  res.status(400).json({ error: 'Array projects diperlukan' });
});

// Persistent image upload endpoint (saves image to Neon DB + local disk cache)
app.post('/api/upload-image', async (req, res) => {
  try {
    const base64 = typeof req.body?.base64 === 'string' ? req.body.base64 : '';
    const match = base64.match(/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!match) {
      return res.status(400).json({ success: false, error: 'Format gambar tidak valid.' });
    }

    const rawExt = match[1].toLowerCase();
    const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
    const mimeType =
      ext === 'png'
        ? 'image/png'
        : ext === 'webp'
        ? 'image/webp'
        : ext === 'gif'
        ? 'image/gif'
        : 'image/jpeg';
    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');

    if (buffer.length === 0 || buffer.length > 20 * 1024 * 1024) {
      return res.status(400).json({ success: false, error: 'Ukuran file tidak valid (maks 20MB).' });
    }

    const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 20);
    const safeFilename = `${hash}.${ext}`;
    const destPath = path.resolve(UPLOADS_DIR, safeFilename);
    if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
      return res.status(400).json({ success: false, error: 'Path file tidak valid.' });
    }

    if (!fs.existsSync(destPath)) {
      fs.writeFileSync(destPath, buffer);
    }

    await saveUploadedImageToNeon(safeFilename, mimeType, buffer);

    return res.json({ success: true, url: `/uploads/${safeFilename}` });
  } catch (err) {
    console.error('Error uploading image:', err);
    return res.status(500).json({ success: false, error: 'Gagal menyimpan gambar di server.' });
  }
});

// Serve uploaded images from disk cache OR Neon PostgreSQL fallback
app.use('/uploads', express.static(UPLOADS_DIR, { maxAge: '365d' }));
app.get('/uploads/:filename', async (req, res) => {
  const rawName = path.basename(req.params.filename || '');
  if (!/^[A-Za-z0-9._-]+$/.test(rawName)) {
    return res.status(400).send('Invalid filename');
  }
  const destPath = path.resolve(UPLOADS_DIR, rawName);
  if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
    return res.status(400).send('Invalid path');
  }

  const fromNeon = await getUploadedImageFromNeon(rawName);
  if (!fromNeon) {
    return res.status(404).send('Not found');
  }

  try {
    if (!fs.existsSync(destPath)) {
      fs.writeFileSync(destPath, fromNeon.data);
    }
  } catch {
    // Ignore local cache write error
  }

  res.setHeader('Content-Type', fromNeon.mimeType);
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  return res.send(fromNeon.data);
});

app.use(
  '/src/assets/images',
  express.static(path.resolve(__dirname, 'src/assets/images'), { maxAge: '30d' })
);

// All Data Endpoint
app.get('/api/all-data', (_req, res) => {
  res.json({
    databaseMode: isNeonConnected() ? 'neon' : 'local',
    neonConfigured: isNeonConfigured(),
    hasAdminSync: syncMeta.hasAdminSync,
    projects,
    profile: companyProfile,
    services: servicesData,
    reports: reportsData,
    media: mediaData,
    adminUsers: adminUsersData,
  });
});

// Company Profile API
app.get('/api/company-profile', (_req, res) => {
  res.json({ profile: companyProfile });
});

app.post('/api/company-profile', (req, res) => {
  companyProfile = { ...(companyProfile || {}), ...req.body };
  saveProfile();
  broadcastToTarget('all', {
    type: 'profile:updated',
    profile: companyProfile,
  });
  res.json({ success: true, profile: companyProfile });
});

// Services API
app.get('/api/services', (_req, res) => {
  res.json({ services: servicesData });
});

app.post('/api/services', (req, res) => {
  if (Array.isArray(req.body.services)) {
    servicesData = req.body.services;
    saveServices();
    broadcastToTarget('all', { type: 'services:updated', services: servicesData });
    return res.json({ success: true, count: servicesData.length });
  }
  res.status(400).json({ error: 'Array services diperlukan' });
});

// Reports API
app.get('/api/reports', (_req, res) => {
  res.json({ reports: reportsData });
});

app.post('/api/reports', (req, res) => {
  if (Array.isArray(req.body.reports)) {
    reportsData = req.body.reports;
    saveReports();
    broadcastToTarget('all', { type: 'reports:updated', reports: reportsData });
    return res.json({ success: true, count: reportsData.length });
  }
  res.status(400).json({ error: 'Array reports diperlukan' });
});

// Media API
app.get('/api/media', (_req, res) => {
  res.json({ media: mediaData });
});

app.post('/api/media', (req, res) => {
  if (Array.isArray(req.body.media)) {
    mediaData = req.body.media;
    saveMedia();
    broadcastToTarget('all', { type: 'media:updated', media: mediaData });
    return res.json({ success: true, count: mediaData.length });
  }
  res.status(400).json({ error: 'Array media diperlukan' });
});

// Admin Users API (never exposes password hashes)
app.get('/api/admin-users', (_req, res) => {
  res.json({ adminUsers: adminUsersData });
});

app.post('/api/admin-users', async (req, res) => {
  const session = getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const role =
    req.body?.role === 'superadmin' || req.body?.role === 'user' ? req.body.role : 'admin';
  const status = req.body?.status === 'inactive' ? 'inactive' : 'active';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !name) {
    return res.status(400).json({ success: false, error: 'Nama dan email admin wajib diisi.' });
  }
  if (adminUsersData.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ success: false, error: 'Email sudah terdaftar.' });
  }

  const newUser: NeonAdminUserRow = {
    id: typeof req.body?.id === 'string' && req.body.id ? req.body.id : `usr-${Date.now()}`,
    email,
    name,
    role,
    status,
    created_at: new Date().toISOString().split('T')[0],
  };

  let passwordHash: string | undefined;
  if (password && password.length >= 6) {
    passwordHash = hashPasswordScrypt(password);
    customAuthHashes[email] = passwordHash;
    saveAuthHashes();
  }

  adminUsersData = [newUser, ...adminUsersData];
  saveAdminUsersDisk();
  await upsertAdminUserInNeon(newUser, passwordHash);

  broadcastToTarget('all', { type: 'adminUsers:updated', adminUsers: adminUsersData });
  return res.status(201).json({ success: true, user: newUser });
});

app.put('/api/admin-users/:id', async (req, res) => {
  const session = getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }

  const { id } = req.params;
  const existing = adminUsersData.find((u) => u.id === id);
  if (!existing) {
    return res.status(404).json({ success: false, error: 'Akun admin tidak ditemukan.' });
  }

  const nextEmail =
    typeof req.body?.email === 'string' && req.body.email.trim()
      ? req.body.email.trim().toLowerCase()
      : existing.email;
  const nextName =
    typeof req.body?.name === 'string' && req.body.name.trim()
      ? req.body.name.trim()
      : existing.name;
  const nextRole =
    req.body?.role === 'superadmin' || req.body?.role === 'admin' || req.body?.role === 'user'
      ? req.body.role
      : existing.role;
  const nextStatus =
    req.body?.status === 'active' || req.body?.status === 'inactive'
      ? req.body.status
      : existing.status;

  const updated: NeonAdminUserRow = {
    ...existing,
    email: nextEmail,
    name: nextName,
    role: nextRole,
    status: nextStatus,
  };

  let passwordHash: string | undefined;
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (password && password.length >= 6) {
    passwordHash = hashPasswordScrypt(password);
    customAuthHashes[nextEmail] = passwordHash;
    saveAuthHashes();
  }

  adminUsersData = adminUsersData.map((u) => (u.id === id ? updated : u));
  saveAdminUsersDisk();
  await upsertAdminUserInNeon(updated, passwordHash);

  broadcastToTarget('all', { type: 'adminUsers:updated', adminUsers: adminUsersData });
  return res.json({ success: true, user: updated });
});

app.delete('/api/admin-users/:id', async (req, res) => {
  const session = getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }

  const { id } = req.params;
  if (adminUsersData.length <= 1) {
    return res.status(400).json({ success: false, error: 'Minimal harus ada 1 akun admin aktif.' });
  }
  const target = adminUsersData.find((u) => u.id === id);
  if (!target) {
    return res.status(404).json({ success: false, error: 'Akun admin tidak ditemukan.' });
  }
  if (target.email.toLowerCase() === session.email.toLowerCase()) {
    return res.status(400).json({ success: false, error: 'Tidak dapat menghapus akun sendiri.' });
  }

  adminUsersData = adminUsersData.filter((u) => u.id !== id);
  saveAdminUsersDisk();
  await deleteAdminUserFromNeon(id);

  broadcastToTarget('all', { type: 'adminUsers:updated', adminUsers: adminUsersData });
  return res.json({ success: true });
});

// REST Comments API routes
app.get('/api/comments', (req, res) => {
  const targetId = req.query.targetId as string;
  if (!targetId || targetId === 'all') {
    return res.json({ comments });
  }
  const filtered = comments.filter((c) => c.targetId === targetId || c.targetId === 'all');
  res.json({ comments: filtered });
});

app.post('/api/comments', (req, res) => {
  const { targetId, authorName, authorRole, isOwner, content, rating } = req.body;
  if (!content) {
    return res.status(400).json({ error: 'Komentar tidak boleh kosong' });
  }
  const item: CommentItem = {
    id: `cmt-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    targetId: targetId || 'global',
    authorName: (authorName || 'Tamu GPC').trim().slice(0, 50),
    authorRole: authorRole || 'Pengunjung',
    isOwner: Boolean(isOwner),
    content: (content || '').trim().slice(0, 1000),
    rating: typeof rating === 'number' ? Math.max(1, Math.min(5, rating)) : undefined,
    createdAt: new Date().toISOString(),
    likes: 0,
  };
  comments.unshift(item);
  saveComments();
  void insertCommentToNeon(item);

  broadcastToTarget(item.targetId, {
    type: 'comment:created',
    targetId: item.targetId,
    comment: item,
  });
  res.status(201).json({ success: true, comment: item });
});

app.delete('/api/comments/:id', (req, res) => {
  const commentId = req.params.id;
  const target = comments.find((c) => c.id === commentId);
  const targetId = target ? target.targetId : 'all';
  comments = comments.filter((c) => c.id !== commentId);
  saveComments();
  void deleteCommentFromNeon(commentId);
  broadcastToTarget(targetId, {
    type: 'comment:deleted',
    commentId,
    targetId,
  });
  res.json({ success: true });
});

// Server-side Admin Authentication API
app.post('/api/auth/login', (req, res) => {
  const clientIp = req.ip || 'unknown';
  const now = Date.now();
  const attempt = loginAttempts.get(clientIp);
  if (attempt && now < attempt.resetAt && attempt.count >= 15) {
    return res.status(429).json({
      success: false,
      error: 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit.',
    });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email dan kata sandi wajib diisi.',
    });
  }

  const matchedUser = adminUsersData.find((u) => u.email.toLowerCase() === email);
  if (matchedUser && matchedUser.status === 'inactive') {
    return res.status(403).json({
      success: false,
      error: 'Akun admin ini berstatus non-aktif.',
    });
  }

  let isAuthenticated = false;
  const envPasscode = (process.env.ADMIN_PASSCODE || '').trim();
  const customHash = customAuthHashes[email];

  if (customHash) {
    isAuthenticated = verifyPasswordScrypt(password, customHash);
  } else if (MASTER_ADMIN_EMAILS.has(email)) {
    if (envPasscode) {
      isAuthenticated = verifyEnvPasscode(password, envPasscode);
    } else {
      isAuthenticated = verifyPasswordScrypt(password, DEFAULT_ADMIN_HASH);
    }
  }

  if (!isAuthenticated) {
    const nextCount = attempt && now < attempt.resetAt ? attempt.count + 1 : 1;
    loginAttempts.set(clientIp, {
      count: nextCount,
      resetAt: attempt && now < attempt.resetAt ? attempt.resetAt : now + 5 * 60 * 1000,
    });
    return res.status(401).json({
      success: false,
      error: 'Email atau kata sandi tidak sesuai.',
    });
  }

  loginAttempts.delete(clientIp);
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, {
    email,
    expiresAt: now + 24 * 60 * 60 * 1000,
  });

  return res.json({ success: true, token, email, user: matchedUser || null });
});

app.post('/api/auth/set-user-password', async (req, res) => {
  const session = getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!email || !password || password.length < 6) {
    return res.status(400).json({
      success: false,
      error: 'Email dan kata sandi minimal 6 karakter wajib diisi.',
    });
  }

  const hash = hashPasswordScrypt(password);
  customAuthHashes[email] = hash;
  saveAuthHashes();
  await setAdminPasswordHashInNeon(email, hash);
  return res.json({ success: true });
});

app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token) {
    activeSessions.delete(token);
  }
  res.json({ success: true });
});

// Vite middleware integration
async function startServer() {
  await bootstrapStorage();

  const PORT = process.env.PORT || 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(Number(PORT), '0.0.0.0', () => {
    console.log(
      `[PT Golden Phi Construction] Server running on http://0.0.0.0:${PORT} (DB: ${
        isNeonConnected() ? 'Neon PostgreSQL' : 'Local JSON'
      })`
    );
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
