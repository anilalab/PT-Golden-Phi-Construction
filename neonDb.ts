import { Pool } from 'pg';
import type { PoolClient } from 'pg';
import {
  optimizeCloudinaryUrl,
  isBlockedImageUrl,
} from './cloudinaryService.ts';

export interface NeonSyncMeta {
  hasAdminSync: boolean;
}

export interface NeonAdminUserRow {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'superadmin' | 'user';
  status: 'active' | 'inactive';
  created_at: string;
}

function getRawDbUrl(): string {
  return (
    process.env.DATABASE_URL ||
    process.env.NEON_DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();
}

export function normalizeImageUrl(url?: string | null): string {
  if (!url) return '';
  if (isBlockedImageUrl(url)) return '';
  return optimizeCloudinaryUrl(url);
}

function containsBlockedImageData(value: unknown, depth = 0): boolean {
  if (depth > 8 || value === null || value === undefined) return false;
  if (typeof value === 'string') {
    return isBlockedImageUrl(value);
  }
  if (Array.isArray(value)) {
    return value.some((item) => containsBlockedImageData(item, depth + 1));
  }
  if (typeof value === 'object') {
    return Object.values(value as Record<string, unknown>).some((v) =>
      containsBlockedImageData(v, depth + 1)
    );
  }
  return false;
}

export function assertNoBase64InPayload(payload: unknown, contextLabel: string): void {
  if (containsBlockedImageData(payload)) {
    throw new Error(
      `[Neon DB] Penyimpanan data Base64/skema terlarang pada ${contextLabel} diblokir. Gunakan URL HTTPS Cloudinary.`
    );
  }
}

let pool: Pool | null = null;
let neonConnected = false;
let schemaInitialized = false;
let lastNeonError: string | null = null;

function isTransientConnectionError(err: any): boolean {
  const msg = String(err?.message || err || '').toLowerCase();
  const code = String(err?.code || '').toUpperCase();
  return (
    msg.includes('timeout') ||
    msg.includes('connection terminated') ||
    msg.includes('connection ended') ||
    msg.includes('econnreset') ||
    msg.includes('etimedout') ||
    msg.includes('econnrefused') ||
    msg.includes('epipe') ||
    code === '57P01' ||
    code === '08001' ||
    code === '08003' ||
    code === '08006'
  );
}

function resetPool() {
  const old = pool;
  pool = null;
  neonConnected = false;
  if (old) {
    void old.end().catch(() => {});
  }
}

export function isNeonConfigured(): boolean {
  return Boolean(getRawDbUrl());
}

export function isNeonConnected(): boolean {
  return neonConnected && pool !== null;
}

export function getLastNeonError(): string | null {
  return lastNeonError;
}

export function getPool(): Pool | null {
  const dbUrl = getRawDbUrl();
  if (!dbUrl) return null;
  if (!pool) {
    const isLocalDb =
      dbUrl.includes('localhost') ||
      dbUrl.includes('127.0.0.1');
    const isServerless = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
    pool = new Pool({
      connectionString: dbUrl,
      ssl: isLocalDb ? false : { rejectUnauthorized: true },
      max: 5,
      idleTimeoutMillis: 20000,
      connectionTimeoutMillis: 30000,
      statement_timeout: 30000,
      keepAlive: true,
      keepAliveInitialDelayMillis: 10000,
      allowExitOnIdle: isServerless,
    });
    pool.on('error', (err) => {
      console.error('[Neon DB] Unexpected pool error:', err.message);
      lastNeonError = err.message;
      if (isTransientConnectionError(err)) {
        resetPool();
      } else {
        neonConnected = false;
      }
    });
  }
  return pool;
}

async function runSchemaInitOnClient(db: Pool): Promise<void> {
  const client = await db.connect();
  let destroyClient = false;
  try {
    await client.query('SELECT 1');

    if (!schemaInitialized) {
      await client.query(`
      CREATE TABLE IF NOT EXISTS gpc_company_profile (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gpc_projects (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL,
        category TEXT NOT NULL,
        location TEXT NOT NULL,
        year INT NOT NULL DEFAULT 2026,
        status TEXT NOT NULL DEFAULT 'Dalam pengerjaan',
        published_status TEXT NOT NULL DEFAULT 'Draft',
        short_desc TEXT NOT NULL DEFAULT '',
        full_desc TEXT NOT NULL DEFAULT '',
        cover_image TEXT NOT NULL DEFAULT '',
        gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
        before_image TEXT,
        progress_image TEXT,
        after_image TEXT,
        land_area TEXT,
        building_area TEXT,
        client_type TEXT,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS gpc_services (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        slug TEXT NOT NULL,
        category_code TEXT NOT NULL,
        short_desc TEXT NOT NULL DEFAULT '',
        full_desc TEXT NOT NULL DEFAULT '',
        features JSONB NOT NULL DEFAULT '[]'::jsonb,
        icon_name TEXT NOT NULL DEFAULT 'Building2',
        image_url TEXT NOT NULL DEFAULT '',
        published_status TEXT NOT NULL DEFAULT 'Published',
        order_num INT NOT NULL DEFAULT 1,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gpc_reports (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        month INT NOT NULL DEFAULT 1,
        month_name TEXT NOT NULL DEFAULT 'Januari',
        year INT NOT NULL DEFAULT 2026,
        period TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Laporan Progres Bulanan',
        project_id TEXT,
        project_name TEXT,
        progress_percentage INT DEFAULT 0,
        planned_percentage INT DEFAULT 0,
        description TEXT NOT NULL DEFAULT '',
        published_date TEXT NOT NULL,
        published_status TEXT NOT NULL DEFAULT 'Draft',
        doc_url TEXT NOT NULL DEFAULT '#',
        doc_name TEXT NOT NULL DEFAULT '',
        images JSONB NOT NULL DEFAULT '[]'::jsonb,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS gpc_media_images (
        id TEXT PRIMARY KEY,
        url TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'proyek',
        project_id TEXT,
        uploaded_at TEXT NOT NULL,
        size_kb INT,
        sort_order INT NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gpc_comments (
        id TEXT PRIMARY KEY,
        target_id TEXT NOT NULL,
        author_name TEXT NOT NULL,
        author_role TEXT NOT NULL,
        is_owner BOOLEAN NOT NULL DEFAULT FALSE,
        content TEXT NOT NULL,
        rating INT,
        likes INT NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS gpc_admin_users (
        id TEXT PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'admin',
        status TEXT NOT NULL DEFAULT 'active',
        password_hash TEXT,
        created_at TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gpc_uploaded_images (
        filename TEXT PRIMARY KEY,
        mime_type TEXT NOT NULL,
        data BYTEA NOT NULL,
        size_bytes INT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gpc_sync_meta (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS gpc_admin_sessions (
        token_hash TEXT PRIMARY KEY,
        email TEXT NOT NULL,
        expires_at BIGINT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_gpc_projects_published ON gpc_projects(published_status);
      CREATE INDEX IF NOT EXISTS idx_gpc_comments_target ON gpc_comments(target_id);
      CREATE INDEX IF NOT EXISTS idx_gpc_reports_period ON gpc_reports(year, month);
      CREATE INDEX IF NOT EXISTS idx_gpc_sessions_expires ON gpc_admin_sessions(expires_at);
    `);
      schemaInitialized = true;
    }
  } catch (err) {
    destroyClient = isTransientConnectionError(err);
    throw err;
  } finally {
    client.release(destroyClient);
  }
}

export async function initNeonDatabase(): Promise<boolean> {
  const firstDb = getPool();
  if (!firstDb) {
    neonConnected = false;
    lastNeonError = 'DATABASE_URL not configured';
    return false;
  }

  for (let attempt = 1; attempt <= 2; attempt++) {
    const db = getPool();
    if (!db) break;
    try {
      await runSchemaInitOnClient(db);
      neonConnected = true;
      lastNeonError = null;
      return true;
    } catch (err: any) {
      lastNeonError = `${err?.code ? `[${err.code}] ` : ''}${err?.message || String(err)}`;
      if (attempt === 1 && isTransientConnectionError(err)) {
        resetPool();
        await new Promise((r) => setTimeout(r, 1500));
        continue;
      }
      console.error('[Neon DB] Initialization failed, using local fallback:', lastNeonError);
      neonConnected = false;
      return false;
    }
  }

  neonConnected = false;
  return false;
}

function safeParseJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'string') {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return val as T;
}

export async function loadAllFromNeon(): Promise<{
  projects: any[];
  profile: any | null;
  services: any[];
  reports: any[];
  media: any[];
  comments: any[];
  syncMeta: NeonSyncMeta;
  adminUsers: NeonAdminUserRow[];
  authHashes: Record<string, string>;
} | null> {
  if (!neonConnected) return null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    const db = getPool();
    if (!db) return null;

    let client: PoolClient | null = null;
    let destroyClient = false;
    try {
      client = await db.connect();
      const projectsRes = await client.query('SELECT * FROM gpc_projects ORDER BY sort_order ASC, created_at DESC');
      const profileRes = await client.query("SELECT data FROM gpc_company_profile WHERE id = 'main'");
      const servicesRes = await client.query('SELECT * FROM gpc_services ORDER BY order_num ASC');
      const reportsRes = await client.query('SELECT * FROM gpc_reports ORDER BY sort_order ASC, created_at DESC');
      const mediaRes = await client.query('SELECT * FROM gpc_media_images ORDER BY sort_order ASC, created_at DESC');
      const commentsRes = await client.query('SELECT * FROM gpc_comments ORDER BY created_at DESC');
      const metaRes = await client.query("SELECT value FROM gpc_sync_meta WHERE key = 'sync_meta'");
      const adminsRes = await client.query('SELECT id, email, name, role, status, password_hash, created_at FROM gpc_admin_users ORDER BY created_at ASC');

  const projects = projectsRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    category: r.category,
    location: r.location,
    year: Number(r.year),
    status: r.status,
    published_status: r.published_status,
    short_desc: r.short_desc,
    full_desc: r.full_desc,
    cover_image: normalizeImageUrl(r.cover_image),
    gallery_images: safeParseJson<string[]>(r.gallery_images, []).map((img) => normalizeImageUrl(img)),
    ...(r.before_image ? { before_image: normalizeImageUrl(r.before_image) } : {}),
    ...(r.progress_image ? { progress_image: normalizeImageUrl(r.progress_image) } : {}),
    ...(r.after_image ? { after_image: normalizeImageUrl(r.after_image) } : {}),
    ...(r.land_area ? { land_area: r.land_area } : {}),
    ...(r.building_area ? { building_area: r.building_area } : {}),
    ...(r.client_type ? { client_type: r.client_type } : {}),
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));

  const profile = profileRes.rows[0] ? safeParseJson<any>(profileRes.rows[0].data, null) : null;

  const services = servicesRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    slug: r.slug,
    category_code: r.category_code,
    short_desc: r.short_desc,
    full_desc: r.full_desc,
    features: safeParseJson<string[]>(r.features, []),
    icon_name: r.icon_name,
    image_url: normalizeImageUrl(r.image_url),
    published_status: r.published_status,
    order_num: Number(r.order_num),
  }));

  const reports = reportsRes.rows.map((r) => ({
    id: r.id,
    title: r.title,
    month: Number(r.month),
    month_name: r.month_name,
    year: Number(r.year),
    period: r.period,
    category: r.category,
    ...(r.project_id ? { project_id: r.project_id } : {}),
    ...(r.project_name ? { project_name: r.project_name } : {}),
    ...(r.progress_percentage !== null && r.progress_percentage !== undefined
      ? { progress_percentage: Number(r.progress_percentage) }
      : {}),
    ...(r.planned_percentage !== null && r.planned_percentage !== undefined
      ? { planned_percentage: Number(r.planned_percentage) }
      : {}),
    description: r.description,
    published_date: r.published_date,
    published_status: r.published_status,
    doc_url: r.doc_url,
    doc_name: r.doc_name,
    images: safeParseJson<string[]>(r.images, []).map((img) => normalizeImageUrl(img)),
    created_at: r.created_at,
    updated_at: r.updated_at,
  }));

  const media = mediaRes.rows.map((r) => ({
    id: r.id,
    url: normalizeImageUrl(r.url),
    name: r.name,
    category: r.category,
    ...(r.project_id ? { project_id: r.project_id } : {}),
    uploaded_at: r.uploaded_at,
    ...(r.size_kb !== null && r.size_kb !== undefined ? { size_kb: Number(r.size_kb) } : {}),
  }));

  const comments = commentsRes.rows.map((r) => ({
    id: r.id,
    targetId: r.target_id,
    authorName: r.author_name,
    authorRole: r.author_role,
    isOwner: Boolean(r.is_owner),
    content: r.content,
    ...(r.rating !== null && r.rating !== undefined ? { rating: Number(r.rating) } : {}),
    likes: Number(r.likes || 0),
    createdAt: r.created_at,
  }));

  const syncMeta = metaRes.rows[0]
    ? safeParseJson<NeonSyncMeta>(metaRes.rows[0].value, { hasAdminSync: false })
    : { hasAdminSync: false };

  const adminUsers: NeonAdminUserRow[] = [];
  const authHashes: Record<string, string> = {};
  for (const r of adminsRes.rows) {
    adminUsers.push({
      id: r.id,
      email: r.email,
      name: r.name,
      role: r.role,
      status: r.status,
      created_at: r.created_at,
    });
    if (r.password_hash) {
      authHashes[String(r.email).toLowerCase()] = r.password_hash;
    }
  }

      lastNeonError = null;
      return {
        projects,
        profile,
        services,
        reports,
        media,
        comments,
        syncMeta,
        adminUsers,
        authHashes,
      };
    } catch (err: any) {
      lastNeonError = `${err?.code ? `[${err.code}] ` : ''}${err?.message || String(err)}`;
      destroyClient = isTransientConnectionError(err);
      if (attempt === 1 && destroyClient) {
        if (client) {
          client.release(true);
          client = null;
        }
        resetPool();
        await new Promise((r) => setTimeout(r, 1000));
        neonConnected = true;
        continue;
      }
      console.error('[Neon DB] Error loading data:', lastNeonError);
      neonConnected = false;
      return null;
    } finally {
      if (client) {
        client.release(destroyClient);
      }
    }
  }

  neonConnected = false;
  return null;
}

export async function replaceProjectsInNeon(projects: any[]): Promise<void> {
  assertNoBase64InPayload(projects, 'gpc_projects');
  const db = getPool();
  if (!db || !neonConnected) return;

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM gpc_projects');
    for (let i = 0; i < projects.length; i++) {
      const p = projects[i];
      await client.query(
        `INSERT INTO gpc_projects (
          id, title, slug, category, location, year, status, published_status,
          short_desc, full_desc, cover_image, gallery_images,
          before_image, progress_image, after_image, land_area, building_area,
          client_type, sort_order, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8,
          $9, $10, $11, $12::jsonb,
          $13, $14, $15, $16, $17,
          $18, $19, $20, $21
        )`,
        [
          String(p.id),
          String(p.title || ''),
          String(p.slug || p.id),
          String(p.category || 'Pembangunan rumah'),
          String(p.location || ''),
          Number(p.year) || 2026,
          String(p.status || 'Dalam pengerjaan'),
          String(p.published_status || 'Draft'),
          String(p.short_desc || ''),
          String(p.full_desc || ''),
          normalizeImageUrl(p.cover_image),
          JSON.stringify(
            Array.isArray(p.gallery_images)
              ? p.gallery_images.map((img: string) => normalizeImageUrl(img)).filter(Boolean)
              : []
          ),
          p.before_image ? normalizeImageUrl(p.before_image) : null,
          p.progress_image ? normalizeImageUrl(p.progress_image) : null,
          p.after_image ? normalizeImageUrl(p.after_image) : null,
          p.land_area || null,
          p.building_area || null,
          p.client_type || null,
          i,
          String(p.created_at || new Date().toISOString()),
          String(p.updated_at || new Date().toISOString()),
        ]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Neon DB] Error replacing projects:', err);
  } finally {
    client.release();
  }
}

export async function saveProfileToNeon(profile: any): Promise<void> {
  assertNoBase64InPayload(profile, 'gpc_company_profile');
  const db = getPool();
  if (!db || !neonConnected || !profile) return;
  try {
    await db.query(
      `INSERT INTO gpc_company_profile (id, data, updated_at)
       VALUES ('main', $1::jsonb, NOW())
       ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
      [JSON.stringify(profile)]
    );
  } catch (err) {
    console.error('[Neon DB] Error saving company profile:', err);
  }
}

export async function replaceServicesInNeon(services: any[]): Promise<void> {
  assertNoBase64InPayload(services, 'gpc_services');
  const db = getPool();
  if (!db || !neonConnected) return;

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM gpc_services');
    for (let i = 0; i < services.length; i++) {
      const s = services[i];
      await client.query(
        `INSERT INTO gpc_services (
          id, title, slug, category_code, short_desc, full_desc,
          features, icon_name, image_url, published_status, order_num, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10, $11, NOW())`,
        [
          String(s.id),
          String(s.title || ''),
          String(s.slug || s.id),
          String(s.category_code || ''),
          String(s.short_desc || ''),
          String(s.full_desc || ''),
          JSON.stringify(Array.isArray(s.features) ? s.features : []),
          String(s.icon_name || 'Building2'),
          normalizeImageUrl(s.image_url),
          String(s.published_status || 'Published'),
          Number(s.order_num ?? i + 1),
        ]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Neon DB] Error saving services:', err);
  } finally {
    client.release();
  }
}

export async function replaceReportsInNeon(reports: any[]): Promise<void> {
  assertNoBase64InPayload(reports, 'gpc_reports');
  const db = getPool();
  if (!db || !neonConnected) return;

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM gpc_reports');
    for (let i = 0; i < reports.length; i++) {
      const r = reports[i];
      await client.query(
        `INSERT INTO gpc_reports (
          id, title, month, month_name, year, period, category,
          project_id, project_name, progress_percentage, planned_percentage,
          description, published_date, published_status, doc_url, doc_name,
          images, sort_order, created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11,
          $12, $13, $14, $15, $16,
          $17::jsonb, $18, $19, $20
        )`,
        [
          String(r.id),
          String(r.title || ''),
          Number(r.month) || 1,
          String(r.month_name || 'Januari'),
          Number(r.year) || 2026,
          String(r.period || ''),
          String(r.category || 'Laporan Progres Bulanan'),
          r.project_id || null,
          r.project_name || null,
          r.progress_percentage !== undefined ? Number(r.progress_percentage) : null,
          r.planned_percentage !== undefined ? Number(r.planned_percentage) : null,
          String(r.description || ''),
          String(r.published_date || new Date().toISOString().split('T')[0]),
          String(r.published_status || 'Draft'),
          String(r.doc_url || '#'),
          String(r.doc_name || ''),
          JSON.stringify(
            Array.isArray(r.images)
              ? r.images.map((img: string) => normalizeImageUrl(img)).filter(Boolean)
              : []
          ),
          i,
          String(r.created_at || new Date().toISOString()),
          String(r.updated_at || new Date().toISOString()),
        ]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Neon DB] Error saving reports:', err);
  } finally {
    client.release();
  }
}

export async function replaceMediaInNeon(media: any[]): Promise<void> {
  assertNoBase64InPayload(media, 'gpc_media_images');
  const db = getPool();
  if (!db || !neonConnected) return;

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    await client.query('DELETE FROM gpc_media_images');
    for (let i = 0; i < media.length; i++) {
      const m = media[i];
      await client.query(
        `INSERT INTO gpc_media_images (
          id, url, name, category, project_id, uploaded_at, size_kb, sort_order
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          String(m.id),
          normalizeImageUrl(m.url),
          String(m.name || ''),
          String(m.category || 'proyek'),
          m.project_id || null,
          String(m.uploaded_at || new Date().toISOString().split('T')[0]),
          m.size_kb !== undefined ? Number(m.size_kb) : null,
          i,
        ]
      );
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('[Neon DB] Error saving media:', err);
  } finally {
    client.release();
  }
}

export async function insertCommentToNeon(comment: any): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query(
      `INSERT INTO gpc_comments (
        id, target_id, author_name, author_role, is_owner, content, rating, likes, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      ON CONFLICT (id) DO NOTHING`,
      [
        String(comment.id),
        String(comment.targetId || 'global'),
        String(comment.authorName || 'Tamu GPC'),
        String(comment.authorRole || 'Pengunjung'),
        Boolean(comment.isOwner),
        String(comment.content || ''),
        typeof comment.rating === 'number' ? comment.rating : null,
        Number(comment.likes || 0),
        String(comment.createdAt || new Date().toISOString()),
      ]
    );
  } catch (err) {
    console.error('[Neon DB] Error inserting comment:', err);
  }
}

export async function deleteCommentFromNeon(commentId: string): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query('DELETE FROM gpc_comments WHERE id = $1', [commentId]);
  } catch (err) {
    console.error('[Neon DB] Error deleting comment:', err);
  }
}

export async function likeCommentInNeon(commentId: string): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query('UPDATE gpc_comments SET likes = likes + 1 WHERE id = $1', [commentId]);
  } catch (err) {
    console.error('[Neon DB] Error liking comment:', err);
  }
}

export async function saveSyncMetaToNeon(meta: NeonSyncMeta): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query(
      `INSERT INTO gpc_sync_meta (key, value, updated_at)
       VALUES ('sync_meta', $1::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [JSON.stringify(meta)]
    );
  } catch (err) {
    console.error('[Neon DB] Error saving sync meta:', err);
  }
}

export async function saveUploadedImageToNeon(
  _filename: string,
  _mimeType: string,
  _buffer: Buffer
): Promise<void> {
  throw new Error(
    '[Neon DB] Penyimpanan file biner ke tabel gpc_uploaded_images dinonaktifkan. Gunakan Cloudinary.'
  );
}

export async function getUploadedImageFromNeon(
  filename: string
): Promise<{ mimeType: string; data: Buffer } | null> {
  const db = getPool();
  if (!db || !neonConnected) return null;
  try {
    const res = await db.query(
      'SELECT mime_type, data FROM gpc_uploaded_images WHERE filename = $1',
      [filename]
    );
    if (res.rows[0]) {
      return {
        mimeType: res.rows[0].mime_type,
        data: Buffer.isBuffer(res.rows[0].data)
          ? res.rows[0].data
          : Buffer.from(res.rows[0].data),
      };
    }
  } catch (err) {
    console.error('[Neon DB] Error fetching uploaded image binary:', err);
  }
  return null;
}

export async function upsertAdminUserInNeon(
  user: NeonAdminUserRow,
  passwordHash?: string
): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    if (passwordHash) {
      await db.query(
        `INSERT INTO gpc_admin_users (id, email, name, role, status, password_hash, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email,
           name = EXCLUDED.name,
           role = EXCLUDED.role,
           status = EXCLUDED.status,
           password_hash = COALESCE(EXCLUDED.password_hash, gpc_admin_users.password_hash),
           updated_at = NOW()`,
        [
          user.id,
          user.email.trim().toLowerCase(),
          user.name,
          user.role,
          user.status,
          passwordHash,
          user.created_at,
        ]
      );
    } else {
      await db.query(
        `INSERT INTO gpc_admin_users (id, email, name, role, status, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         ON CONFLICT (id) DO UPDATE SET
           email = EXCLUDED.email,
           name = EXCLUDED.name,
           role = EXCLUDED.role,
           status = EXCLUDED.status,
           updated_at = NOW()`,
        [
          user.id,
          user.email.trim().toLowerCase(),
          user.name,
          user.role,
          user.status,
          user.created_at,
        ]
      );
    }
  } catch (err) {
    console.error('[Neon DB] Error upserting admin user:', err);
  }
}

export async function setAdminPasswordHashInNeon(
  email: string,
  passwordHash: string
): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  const normalized = email.trim().toLowerCase();
  try {
    const updated = await db.query(
      'UPDATE gpc_admin_users SET password_hash = $1, updated_at = NOW() WHERE email = $2',
      [passwordHash, normalized]
    );
    if ((updated.rowCount ?? 0) === 0) {
      await db.query(
        `INSERT INTO gpc_admin_users (id, email, name, role, status, password_hash, created_at, updated_at)
         VALUES ($1, $2, $3, 'admin', 'active', $4, $5, NOW())
         ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW()`,
        [
          `usr-${Date.now()}`,
          normalized,
          normalized.split('@')[0] || 'Admin GPC',
          passwordHash,
          new Date().toISOString().split('T')[0],
        ]
      );
    }
  } catch (err) {
    console.error('[Neon DB] Error updating admin password hash:', err);
  }
}

export async function deleteAdminUserFromNeon(id: string): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query('DELETE FROM gpc_admin_users WHERE id = $1', [id]);
  } catch (err) {
    console.error('[Neon DB] Error deleting admin user:', err);
  }
}

export async function seedInitialAdminUsersInNeon(
  defaultUsers: NeonAdminUserRow[],
  existingAuthHashes: Record<string, string>
): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    const countRes = await db.query('SELECT COUNT(*)::int AS cnt FROM gpc_admin_users');
    const count = Number(countRes.rows[0]?.cnt || 0);
    if (count === 0) {
      for (const u of defaultUsers) {
        const hash = existingAuthHashes[u.email.toLowerCase()];
        await upsertAdminUserInNeon(u, hash);
      }
    }
  } catch (err) {
    console.error('[Neon DB] Error seeding admin users:', err);
  }
}

export async function seedUploadedFilesFromDiskToNeon(_uploadsDir: string): Promise<void> {
  // Disabled: binary images are stored exclusively on Cloudinary, never in Neon PostgreSQL.
}

export async function saveAdminSessionToNeon(
  tokenHash: string,
  email: string,
  expiresAt: number
): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query(
      `INSERT INTO gpc_admin_sessions (token_hash, email, expires_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (token_hash) DO UPDATE SET email = EXCLUDED.email, expires_at = EXCLUDED.expires_at`,
      [tokenHash, email.trim().toLowerCase(), expiresAt]
    );
  } catch (err) {
    console.error('[Neon DB] Error saving admin session:', err);
  }
}

export async function getAdminSessionFromNeon(
  tokenHash: string
): Promise<{ email: string; expiresAt: number } | null> {
  const db = getPool();
  if (!db || !neonConnected) return null;
  try {
    const res = await db.query(
      'SELECT email, expires_at FROM gpc_admin_sessions WHERE token_hash = $1',
      [tokenHash]
    );
    const row = res.rows[0];
    if (!row) return null;
    const expiresAt = Number(row.expires_at);
    if (Date.now() > expiresAt) {
      await db.query('DELETE FROM gpc_admin_sessions WHERE token_hash = $1', [tokenHash]);
      return null;
    }
    return { email: String(row.email), expiresAt };
  } catch (err) {
    console.error('[Neon DB] Error reading admin session:', err);
    return null;
  }
}

export async function deleteAdminSessionFromNeon(tokenHash: string): Promise<void> {
  const db = getPool();
  if (!db || !neonConnected) return;
  try {
    await db.query('DELETE FROM gpc_admin_sessions WHERE token_hash = $1', [tokenHash]);
  } catch (err) {
    console.error('[Neon DB] Error deleting admin session:', err);
  }
}

export async function loadAdminUsersAndHashesFromNeon(): Promise<{
  adminUsers: NeonAdminUserRow[];
  authHashes: Record<string, string>;
} | null> {
  const db = getPool();
  if (!db || !neonConnected) return null;
  try {
    const res = await db.query(
      'SELECT id, email, name, role, status, password_hash, created_at FROM gpc_admin_users ORDER BY created_at ASC'
    );
    const adminUsers: NeonAdminUserRow[] = [];
    const authHashes: Record<string, string> = {};
    for (const r of res.rows) {
      adminUsers.push({
        id: r.id,
        email: r.email,
        name: r.name,
        role: r.role,
        status: r.status,
        created_at: r.created_at,
      });
      if (r.password_hash) {
        authHashes[String(r.email).toLowerCase()] = r.password_hash;
      }
    }
    return { adminUsers, authHashes };
  } catch (err) {
    console.error('[Neon DB] Error loading admin users:', err);
    return null;
  }
}
