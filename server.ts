import 'dotenv/config';
import express from 'express';
import http from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import multer from 'multer';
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
  getUploadedImageFromNeon,
  upsertAdminUserInNeon,
  setAdminPasswordHashInNeon,
  deleteAdminUserFromNeon,
  seedInitialAdminUsersInNeon,
  saveAdminSessionToNeon,
  getAdminSessionFromNeon,
  deleteAdminSessionFromNeon,
  loadAdminUsersAndHashesFromNeon,
  getLastNeonError,
  normalizeImageUrl,
} from './neonDb.ts';
import type { NeonAdminUserRow } from './neonDb.ts';
import {
  validateCloudinaryConfig,
  uploadBufferToCloudinary,
  isBlockedImageUrl,
  optimizeCloudinaryUrl,
  extractCloudinaryPublicId,
  collectProjectImageUrls,
  collectAllReferencedImageUrls,
  destroyUnusedRemovedCloudinaryImages,
} from './cloudinaryService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IS_VERCEL = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB max
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES.has((file.mimetype || '').toLowerCase())) {
      cb(null, true);
    } else {
      cb(new Error('Format gambar tidak didukung. Gunakan JPG, PNG, WEBP, atau GIF.'));
    }
  },
});

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

const server = http.createServer(app);
const wss = IS_VERCEL ? null : new WebSocketServer({ server });

// Data storage paths (on Vercel use /tmp writable cache + bundled data/ as read-only seed)
const SEED_DATA_DIR = path.resolve(__dirname, 'data');
const DATA_DIR = IS_VERCEL ? path.join('/tmp', 'gpc-data') : SEED_DATA_DIR;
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

try {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
} catch {
  // Ignore if filesystem is read-only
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
    const seedAuthFile = path.join(SEED_DATA_DIR, 'auth_users.json');
    if (fs.existsSync(AUTH_USERS_FILE)) {
      customAuthHashes = JSON.parse(fs.readFileSync(AUTH_USERS_FILE, 'utf-8')) || {};
    } else if (IS_VERCEL && fs.existsSync(seedAuthFile)) {
      customAuthHashes = JSON.parse(fs.readFileSync(seedAuthFile, 'utf-8')) || {};
    }
  } catch {
    customAuthHashes = {};
  }
}

function saveAuthHashes() {
  if (isNeonConnected()) return;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(AUTH_USERS_FILE, JSON.stringify(customAuthHashes, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving auth hashes:', err);
  }
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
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

async function getValidSession(
  req: express.Request
): Promise<{ email: string; expiresAt: number } | null> {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;

  const memSession = activeSessions.get(token);
  if (memSession) {
    if (Date.now() > memSession.expiresAt) {
      activeSessions.delete(token);
      return null;
    }
    return memSession;
  }

  if (isNeonConnected()) {
    const dbSession = await getAdminSessionFromNeon(hashToken(token));
    if (dbSession) {
      activeSessions.set(token, dbSession);
      return dbSession;
    }
  }
  return null;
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
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(data);
    }
    if (IS_VERCEL) {
      const seedPath = path.join(SEED_DATA_DIR, path.basename(filePath));
      if (fs.existsSync(seedPath)) {
        const data = fs.readFileSync(seedPath, 'utf-8');
        return JSON.parse(data);
      }
    }
  } catch (err) {
    console.warn(`Error reading ${filePath}:`, err);
  }
  return fallback;
}

function saveJsonFile(filePath: string, data: any) {
  if (isNeonConnected()) return;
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

let diskLoaded = false;
let lastNeonConnectAttemptAt = 0;
let lastNeonRefreshAt = 0;
let activeConnectPromise: Promise<void> | null = null;
const NEON_RECONNECT_COOLDOWN_MS = 10000;
const NEON_READ_CACHE_TTL_MS = IS_VERCEL ? 5000 : 30000;

async function connectAndHydrateNeon(): Promise<void> {
  if (!diskLoaded) {
    loadAllDataFromDisk();
    diskLoaded = true;
  }

  lastNeonConnectAttemptAt = Date.now();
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

  const neonData = await loadAllFromNeon();
  if (!neonData) return;

  // Migrate seed JSON data to Neon ONLY if Neon tables are still empty; otherwise Neon is strictly authoritative
  if (neonData.projects.length === 0 && projects.length > 0) {
    await replaceProjectsInNeon(projects);
  } else {
    projects = neonData.projects;
  }

  if (!neonData.profile && companyProfile) {
    await saveProfileToNeon(companyProfile);
  } else if (neonData.profile) {
    companyProfile = neonData.profile;
  }

  if (neonData.services.length === 0 && servicesData.length > 0) {
    await replaceServicesInNeon(servicesData);
  } else {
    servicesData = neonData.services;
  }

  if (neonData.reports.length === 0 && reportsData.length > 0) {
    await replaceReportsInNeon(reportsData);
  } else {
    reportsData = neonData.reports;
  }

  if (neonData.media.length === 0 && mediaData.length > 0) {
    await replaceMediaInNeon(mediaData);
  } else {
    mediaData = neonData.media;
  }

  if (neonData.comments.length === 0 && comments.length > 0) {
    for (const c of comments) {
      await insertCommentToNeon(c);
    }
  } else {
    comments = neonData.comments;
  }

  if (!neonData.syncMeta.hasAdminSync && syncMeta.hasAdminSync) {
    await saveSyncMetaToNeon(syncMeta);
  } else {
    syncMeta = neonData.syncMeta;
  }

  if (neonData.adminUsers.length > 0) {
    adminUsersData = neonData.adminUsers;
  }
  customAuthHashes = { ...customAuthHashes, ...neonData.authHashes };
  lastNeonRefreshAt = Date.now();
}

export async function ensureBootstrapped(): Promise<void> {
  if (!diskLoaded) {
    loadAllDataFromDisk();
    diskLoaded = true;
  }

  if (isNeonConnected()) return;
  if (!isNeonConfigured()) return;

  if (activeConnectPromise) {
    await activeConnectPromise;
    return;
  }

  const now = Date.now();
  if (lastNeonConnectAttemptAt > 0 && now - lastNeonConnectAttemptAt < NEON_RECONNECT_COOLDOWN_MS) {
    return;
  }

  activeConnectPromise = connectAndHydrateNeon()
    .catch((err) => {
      console.error('[PT GPC] Bootstrap error:', err);
    })
    .finally(() => {
      activeConnectPromise = null;
    });

  await activeConnectPromise;
}

async function refreshFromNeon(force = false): Promise<void> {
  if (!isNeonConnected()) {
    await ensureBootstrapped();
    if (!isNeonConnected()) return;
  }

  if (!force && lastNeonRefreshAt > 0 && Date.now() - lastNeonRefreshAt < NEON_READ_CACHE_TTL_MS) {
    return;
  }

  const neonData = await loadAllFromNeon();
  if (!neonData) return;
  projects = neonData.projects;
  if (neonData.profile) companyProfile = neonData.profile;
  servicesData = neonData.services;
  reportsData = neonData.reports;
  mediaData = neonData.media;
  comments = neonData.comments;
  syncMeta = neonData.syncMeta;
  if (neonData.adminUsers.length > 0) {
    adminUsersData = neonData.adminUsers;
  }
  customAuthHashes = { ...customAuthHashes, ...neonData.authHashes };
  lastNeonRefreshAt = Date.now();
}

async function markAdminSynced() {
  if (!syncMeta.hasAdminSync) {
    syncMeta.hasAdminSync = true;
    saveJsonFile(SYNC_META_FILE, syncMeta);
    await saveSyncMetaToNeon(syncMeta);
  }
}

function saveComments() {
  saveJsonFile(COMMENTS_FILE, comments);
}

async function saveProjects() {
  saveJsonFile(PROJECTS_FILE, projects);
  await replaceProjectsInNeon(projects);
  lastNeonRefreshAt = Date.now();
}

async function saveProfile() {
  saveJsonFile(PROFILE_FILE, companyProfile);
  await saveProfileToNeon(companyProfile);
  lastNeonRefreshAt = Date.now();
}

async function saveServices() {
  saveJsonFile(SERVICES_FILE, servicesData);
  await replaceServicesInNeon(servicesData);
  lastNeonRefreshAt = Date.now();
}

async function saveReports() {
  saveJsonFile(REPORTS_FILE, reportsData);
  await replaceReportsInNeon(reportsData);
  lastNeonRefreshAt = Date.now();
}

async function saveMedia() {
  saveJsonFile(MEDIA_FILE, mediaData);
  await replaceMediaInNeon(mediaData);
  lastNeonRefreshAt = Date.now();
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

// WebSocket Event Handling (active in Node server mode)
if (wss) {
wss.on('connection', (ws: WebSocket) => {
  const clientMeta: ClientMeta = { ws, targetId: 'all' };
  clients.add(clientMeta);

  ws.on('message', async (raw: string) => {
    try {
      const data = JSON.parse(raw.toString());
      if (data.type === 'join') {
        await refreshFromNeon();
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
          await insertCommentToNeon(item);

          broadcastToTarget(item.targetId, {
            type: 'comment:created',
            targetId: item.targetId,
            comment: item,
          });
        }
      } else if (data.type === 'comment:like') {
        const commentId = data.commentId;
        await refreshFromNeon();
        const target = comments.find((c) => c.id === commentId);
        if (target) {
          target.likes = (target.likes || 0) + 1;
          saveComments();
          await likeCommentInNeon(String(commentId));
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
}

// Ensure Neon & disk storage are initialized on every API/upload request (critical for Vercel Serverless)
app.use(['/api', '/uploads'], async (_req, _res, next) => {
  await ensureBootstrapped();
  next();
});

// Database & Cloudinary health endpoint (never exposes secrets)
app.get('/api/health', (_req, res) => {
  const cloudinaryStatus = validateCloudinaryConfig();
  res.json({
    ok: true,
    databaseMode: isNeonConnected() ? 'neon' : 'local',
    neonConfigured: isNeonConfigured(),
    neonError: isNeonConnected() ? null : getLastNeonError(),
    cloudinaryConfigured: cloudinaryStatus.valid,
  });
});

function payloadHasBlockedImageData(value: unknown, depth = 0): boolean {
  if (depth > 8 || value === null || value === undefined) return false;
  if (typeof value === 'string') {
    return isBlockedImageUrl(value);
  }
  if (Array.isArray(value)) {
    return value.some((item) => payloadHasBlockedImageData(item, depth + 1));
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).some((v) =>
      payloadHasBlockedImageData(v, depth + 1)
    );
  }
  return false;
}

function sanitizeProjectRecord(p: any) {
  const normalizedCover = normalizeImageUrl(p.cover_image);
  const normalizedGallery = Array.isArray(p.gallery_images)
    ? Array.from(new Set(p.gallery_images.map((img: string) => normalizeImageUrl(img)).filter(Boolean)))
    : [];
  const finalGallery =
    normalizedCover && !normalizedGallery.includes(normalizedCover)
      ? [normalizedCover, ...normalizedGallery]
      : normalizedGallery;

  return {
    ...p,
    cover_image: normalizedCover || finalGallery[0] || '',
    gallery_images: finalGallery,
    ...(p.before_image ? { before_image: normalizeImageUrl(p.before_image) } : {}),
    ...(p.progress_image ? { progress_image: normalizeImageUrl(p.progress_image) } : {}),
    ...(p.after_image ? { after_image: normalizeImageUrl(p.after_image) } : {}),
  };
}

function pruneMediaLinkedToRemovedProjectImages(
  removedUrls: string[],
  affectedProjectIds: Set<string>
): boolean {
  if (removedUrls.length === 0 && affectedProjectIds.size === 0) return false;
  const removedPublicIds = new Set(
    removedUrls.map((u) => extractCloudinaryPublicId(u)).filter((v): v is string => Boolean(v))
  );
  const removedNormUrls = new Set(removedUrls.map((u) => optimizeCloudinaryUrl(u)).filter(Boolean));
  const stillUsedInProjects = new Set(
    collectProjectImageUrls(projects).map((u) => optimizeCloudinaryUrl(u)).filter(Boolean)
  );
  const stillUsedProjectPublicIds = new Set(
    collectProjectImageUrls(projects)
      .map((u) => extractCloudinaryPublicId(u))
      .filter((v): v is string => Boolean(v))
  );

  const prevLen = mediaData.length;
  mediaData = mediaData.filter((m: any) => {
    if (!m?.project_id || !affectedProjectIds.has(String(m.project_id))) {
      return true;
    }
    const norm = optimizeCloudinaryUrl(m.url);
    const pid = extractCloudinaryPublicId(m.url);
    const matchesRemoved =
      (norm && removedNormUrls.has(norm)) || (pid && removedPublicIds.has(pid));
    if (!matchesRemoved) return true;
    const stillUsed =
      (norm && stillUsedInProjects.has(norm)) || (pid && stillUsedProjectPublicIds.has(pid));
    return stillUsed;
  });
  return mediaData.length !== prevLen;
}

function scheduleUnusedCloudinaryCleanup(candidateOldUrls: string[]): void {
  if (candidateOldUrls.length === 0) return;
  const currentReferenced = collectAllReferencedImageUrls({
    projects,
    media: mediaData,
    services: servicesData,
    reports: reportsData,
  });
  void destroyUnusedRemovedCloudinaryImages(candidateOldUrls, currentReferenced).catch((err) => {
    console.warn('[Cloudinary] Cleanup warning:', err?.message || err);
  });
}

// Real-Time REST Projects API
app.get('/api/projects', async (_req, res) => {
  await refreshFromNeon();
  res.json({ projects });
});

app.post('/api/projects', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  if (payloadHasBlockedImageData(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan. Silakan unggah gambar melalui Cloudinary.',
    });
  }
  await refreshFromNeon(true);
  const newProject = req.body;
  if (!newProject || !newProject.title) {
    return res.status(400).json({ error: 'Nama proyek wajib diisi' });
  }
  const previousUrls = collectProjectImageUrls(projects);
  const projectItem = sanitizeProjectRecord({
    ...newProject,
    id: newProject.id || `gpc-prj-${Date.now()}`,
    created_at: newProject.created_at || new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  const idx = projects.findIndex((p) => p.id === projectItem.id);
  if (idx >= 0) {
    projects[idx] = sanitizeProjectRecord({ ...projects[idx], ...projectItem });
  } else {
    projects.unshift(projectItem);
  }
  await saveProjects();
  await markAdminSynced();
  scheduleUnusedCloudinaryCleanup(previousUrls);
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  res.status(201).json({ success: true, project: projectItem });
});

app.put('/api/projects/:id', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  if (payloadHasBlockedImageData(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan. Silakan unggah gambar melalui Cloudinary.',
    });
  }
  await refreshFromNeon(true);
  const { id } = req.params;
  const updates = req.body;
  const idx = projects.findIndex((p) => p.id === id);
  const previousUrls = idx >= 0 ? collectProjectImageUrls([projects[idx]]) : [];

  if (idx === -1) {
    const newPrj = sanitizeProjectRecord({
      ...updates,
      id,
      created_at: updates.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    projects.unshift(newPrj);
    await saveProjects();
    await markAdminSynced();
    broadcastToTarget('all', { type: 'projects:updated', projects });
    return res.json({ success: true, project: newPrj });
  }

  projects[idx] = sanitizeProjectRecord({
    ...projects[idx],
    ...updates,
    updated_at: new Date().toISOString(),
  });
  await saveProjects();

  const mediaChanged = pruneMediaLinkedToRemovedProjectImages(previousUrls, new Set([id]));
  if (mediaChanged) {
    await saveMedia();
    broadcastToTarget('all', { type: 'media:updated', media: mediaData });
  }

  await markAdminSynced();
  scheduleUnusedCloudinaryCleanup(previousUrls);
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  res.json({ success: true, project: projects[idx] });
});

app.delete('/api/projects/:id', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  await refreshFromNeon(true);
  const { id } = req.params;
  const targetProject = projects.find((p) => p.id === id);
  const removedUrls = targetProject ? collectProjectImageUrls([targetProject]) : [];

  projects = projects.filter((p) => p.id !== id);
  await saveProjects();

  const mediaChanged = pruneMediaLinkedToRemovedProjectImages(removedUrls, new Set([id]));
  if (mediaChanged) {
    await saveMedia();
    broadcastToTarget('all', { type: 'media:updated', media: mediaData });
  }

  await markAdminSynced();
  scheduleUnusedCloudinaryCleanup(removedUrls);
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  res.json({ success: true });
});

app.post('/api/projects/sync', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  const { projects: incomingProjects } = req.body || {};
  if (!Array.isArray(incomingProjects)) {
    return res.status(400).json({ error: 'Array projects diperlukan' });
  }
  if (payloadHasBlockedImageData(incomingProjects)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan disimpan ke Neon PostgreSQL. Gunakan upload Cloudinary.',
    });
  }

  await refreshFromNeon(true);
  const previousProjects = [...projects];
  const previousUrls = collectProjectImageUrls(previousProjects);
  const nextSanitized = incomingProjects.map((p: any) => sanitizeProjectRecord(p));
  const nextIds = new Set(nextSanitized.map((p: any) => String(p.id)));
  const affectedIds = new Set<string>();
  for (const prev of previousProjects) {
    if (!nextIds.has(String(prev.id))) {
      affectedIds.add(String(prev.id));
    } else {
      const nextMatch = nextSanitized.find((np: any) => np.id === prev.id);
      if (nextMatch) {
        const prevUrlsSet = new Set(collectProjectImageUrls([prev]));
        const nextUrlsSet = new Set(collectProjectImageUrls([nextMatch]));
        for (const u of prevUrlsSet) {
          if (!nextUrlsSet.has(u)) {
            affectedIds.add(String(prev.id));
          }
        }
      }
    }
  }

  projects = nextSanitized;
  await saveProjects();

  const currentProjectUrls = new Set(collectProjectImageUrls(projects));
  const removedUrls = previousUrls.filter((u) => !currentProjectUrls.has(u));
  const mediaChanged = pruneMediaLinkedToRemovedProjectImages(removedUrls, affectedIds);
  if (mediaChanged) {
    await saveMedia();
    broadcastToTarget('all', { type: 'media:updated', media: mediaData });
  }

  await markAdminSynced();
  scheduleUnusedCloudinaryCleanup(removedUrls);
  broadcastToTarget('all', {
    type: 'projects:updated',
    projects,
  });
  return res.json({ success: true, count: projects.length });
});

// Server-side signed Cloudinary image upload (streams multipart image buffer to Cloudinary; never stores Base64/binary in Neon DB)
const handleCloudinaryUpload = async (req: express.Request, res: express.Response) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }

  const configValidation = validateCloudinaryConfig();
  if (!configValidation.valid) {
    return res.status(503).json({
      success: false,
      error: configValidation.message,
      missingEnv: configValidation.missing,
    });
  }

  uploadMiddleware.single('file')(req, res, async (multerErr: any) => {
    if (multerErr) {
      const status = multerErr?.code === 'LIMIT_FILE_SIZE' ? 400 : 400;
      const msg =
        multerErr?.code === 'LIMIT_FILE_SIZE'
          ? 'Ukuran file gambar maksimal 10MB.'
          : multerErr?.message || 'File gambar tidak valid.';
      return res.status(status).json({ success: false, error: msg });
    }

    if (typeof req.body?.base64 === 'string') {
      return res.status(400).json({
        success: false,
        error: 'Unggah data Base64 dinonaktifkan. Kirim file gambar melalui FormData (field "file") ke Cloudinary.',
      });
    }

    if (!req.file || !req.file.buffer || req.file.buffer.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'File gambar wajib disertakan (field "file").',
      });
    }

    try {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, req.file.originalname);
      return res.json({
        success: true,
        url: uploaded.secure_url,
        secure_url: uploaded.secure_url,
        public_id: uploaded.public_id,
        bytes: uploaded.bytes,
      });
    } catch (err: any) {
      console.error('[Cloudinary] Upload failed:', err?.message || err);
      const status = typeof err?.statusCode === 'number' ? err.statusCode : 500;
      return res.status(status).json({
        success: false,
        error: err?.message || 'Gagal mengunggah gambar ke Cloudinary.',
      });
    }
  });
};

app.post('/api/upload-image', handleCloudinaryUpload);
app.post('/api/cloudinary/upload', handleCloudinaryUpload);

// Serve legacy /uploads/:filename images if any older path exists
app.get('/uploads/:filename', async (req, res) => {
  const rawName = path.basename(req.params.filename || '');
  if (!/^[A-Za-z0-9._-]+$/.test(rawName)) {
    return res.status(400).send('Invalid filename');
  }

  const fromNeon = await getUploadedImageFromNeon(rawName);
  if (fromNeon) {
    res.setHeader('Content-Type', fromNeon.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(fromNeon.data);
  }

  const destPath = path.resolve(UPLOADS_DIR, rawName);
  if (destPath.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(destPath)) {
    return res.sendFile(destPath);
  }
  return res.status(404).send('Not found');
});

// Serve static images from public/images/
app.use(
  '/images',
  express.static(path.resolve(__dirname, 'public/images'), { maxAge: '30d' })
);

// All Data Endpoint (reads directly from Neon PostgreSQL)
app.get('/api/all-data', async (_req, res) => {
  await refreshFromNeon();
  res.json({
    databaseMode: isNeonConnected() ? 'neon' : 'local',
    neonConfigured: isNeonConfigured(),
    neonError: isNeonConnected() ? null : getLastNeonError(),
    cloudinaryConfigured: validateCloudinaryConfig().valid,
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
app.get('/api/company-profile', async (_req, res) => {
  await refreshFromNeon();
  res.json({ profile: companyProfile });
});

app.post('/api/company-profile', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  if (payloadHasBlockedImageData(req.body)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan disimpan ke database.',
    });
  }
  await refreshFromNeon(true);
  companyProfile = { ...(companyProfile || {}), ...req.body };
  await saveProfile();
  broadcastToTarget('all', {
    type: 'profile:updated',
    profile: companyProfile,
  });
  res.json({ success: true, profile: companyProfile });
});

// Services API
app.get('/api/services', async (_req, res) => {
  await refreshFromNeon();
  res.json({ services: servicesData });
});

app.post('/api/services', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  if (!Array.isArray(req.body?.services)) {
    return res.status(400).json({ error: 'Array services diperlukan' });
  }
  if (payloadHasBlockedImageData(req.body.services)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan. Gunakan URL gambar Cloudinary.',
    });
  }
  await refreshFromNeon(true);
  const previousServiceUrls = servicesData.map((s: any) => s?.image_url).filter(Boolean);
  servicesData = req.body.services.map((s: any) => ({
    ...s,
    image_url: normalizeImageUrl(s.image_url),
  }));
  await saveServices();
  scheduleUnusedCloudinaryCleanup(previousServiceUrls);
  broadcastToTarget('all', { type: 'services:updated', services: servicesData });
  return res.json({ success: true, count: servicesData.length });
});

// Reports API
app.get('/api/reports', async (_req, res) => {
  await refreshFromNeon();
  res.json({ reports: reportsData });
});

app.post('/api/reports', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  if (!Array.isArray(req.body?.reports)) {
    return res.status(400).json({ error: 'Array reports diperlukan' });
  }
  if (payloadHasBlockedImageData(req.body.reports)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan. Gunakan URL gambar Cloudinary.',
    });
  }
  await refreshFromNeon(true);
  const previousReportUrls = reportsData.flatMap((r: any) => (Array.isArray(r?.images) ? r.images : []));
  reportsData = req.body.reports.map((r: any) => ({
    ...r,
    images: Array.isArray(r.images)
      ? r.images.map((img: string) => normalizeImageUrl(img)).filter(Boolean)
      : [],
  }));
  await saveReports();
  scheduleUnusedCloudinaryCleanup(previousReportUrls);
  broadcastToTarget('all', { type: 'reports:updated', reports: reportsData });
  return res.json({ success: true, count: reportsData.length });
});

// Media API
app.get('/api/media', async (_req, res) => {
  await refreshFromNeon();
  res.json({ media: mediaData });
});

app.post('/api/media', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  if (!Array.isArray(req.body?.media)) {
    return res.status(400).json({ error: 'Array media diperlukan' });
  }
  if (payloadHasBlockedImageData(req.body.media)) {
    return res.status(400).json({
      success: false,
      error: 'Data gambar Base64 tidak diperbolehkan disimpan ke Neon PostgreSQL. Gunakan upload Cloudinary.',
    });
  }
  await refreshFromNeon(true);
  const previousMediaUrls = mediaData.map((m: any) => m?.url).filter(Boolean);
  mediaData = req.body.media
    .map((m: any) => ({
      ...m,
      url: normalizeImageUrl(m.url),
    }))
    .filter((m: any) => Boolean(m.url));
  await saveMedia();
  scheduleUnusedCloudinaryCleanup(previousMediaUrls);
  broadcastToTarget('all', { type: 'media:updated', media: mediaData });
  return res.json({ success: true, count: mediaData.length });
});

// Admin Users API (never exposes password hashes)
app.get('/api/admin-users', async (_req, res) => {
  await refreshFromNeon();
  res.json({ adminUsers: adminUsersData });
});

app.post('/api/admin-users', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  await refreshFromNeon(true);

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
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  await refreshFromNeon(true);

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
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  await refreshFromNeon(true);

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
app.get('/api/comments', async (req, res) => {
  await refreshFromNeon();
  const targetId = req.query.targetId as string;
  if (!targetId || targetId === 'all') {
    return res.json({ comments });
  }
  const filtered = comments.filter((c) => c.targetId === targetId || c.targetId === 'all');
  res.json({ comments: filtered });
});

app.post('/api/comments', async (req, res) => {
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
  await insertCommentToNeon(item);

  broadcastToTarget(item.targetId, {
    type: 'comment:created',
    targetId: item.targetId,
    comment: item,
  });
  res.status(201).json({ success: true, comment: item });
});

app.post('/api/comments/:id/like', async (req, res) => {
  const commentId = req.params.id;
  await refreshFromNeon();
  const target = comments.find((c) => c.id === commentId);
  if (target) {
    target.likes = (target.likes || 0) + 1;
    saveComments();
  }
  await likeCommentInNeon(commentId);
  if (target) {
    broadcastToTarget(target.targetId, {
      type: 'comment:updated',
      targetId: target.targetId,
      comment: target,
    });
  }
  res.json({ success: true, comment: target || null });
});

app.delete('/api/comments/:id', async (req, res) => {
  const session = await getValidSession(req);
  if (!session) {
    return res.status(401).json({ success: false, error: 'Sesi otorisasi admin tidak valid.' });
  }
  const commentId = req.params.id;
  await refreshFromNeon(true);
  const target = comments.find((c) => c.id === commentId);
  const targetId = target ? target.targetId : 'all';
  comments = comments.filter((c) => c.id !== commentId);
  saveComments();
  await deleteCommentFromNeon(commentId);
  broadcastToTarget(targetId, {
    type: 'comment:deleted',
    commentId,
    targetId,
  });
  res.json({ success: true });
});

// Server-side Admin Authentication API
app.post('/api/auth/login', async (req, res) => {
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

  if (isNeonConnected()) {
    const freshAdmins = await loadAdminUsersAndHashesFromNeon();
    if (freshAdmins) {
      if (freshAdmins.adminUsers.length > 0) {
        adminUsersData = freshAdmins.adminUsers;
      }
      customAuthHashes = { ...customAuthHashes, ...freshAdmins.authHashes };
    }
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
  const expiresAt = now + 24 * 60 * 60 * 1000;
  activeSessions.set(token, {
    email,
    expiresAt,
  });
  await saveAdminSessionToNeon(hashToken(token), email, expiresAt);

  return res.json({ success: true, token, email, user: matchedUser || null });
});

app.post('/api/auth/set-user-password', async (req, res) => {
  const session = await getValidSession(req);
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

app.post('/api/auth/logout', async (req, res) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (token) {
    activeSessions.delete(token);
    await deleteAdminSessionFromNeon(hashToken(token));
  }
  res.json({ success: true });
});

// Vite middleware integration (only when running standalone Node server, not Vercel Serverless)
async function startServer() {
  await ensureBootstrapped();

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

if (!IS_VERCEL) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
  });
}

export { app };
export default app;
