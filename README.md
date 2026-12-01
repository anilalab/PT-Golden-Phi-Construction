# PT Golden Phi Construction (GPC) — Official Web Application

Website resmi Company Profile & Portofolio Proyek Rumah Mewah untuk **PT Golden Phi Construction (GPC)** dengan identitas visual **Golden Black Luxury**. Dilengkapi sistem administrasi terproteksi, manajemen proyek rancang bangun, dokumen laporan mutu, layanan multidisiplin, serta pengaturan profil perusahaan yang terhubung secara real-time ke database PostgreSQL Supabase.

---

## 1. Identitas Visual & Data Resmi Perusahaan

### Palet Warna Golden Black Luxury
- **Gold Utama**: `#D4AF37`
- **Gold Terang**: `#F5D76E`
- **Gold Gelap**: `#9C7615`
- **Black Utama**: `#080808`
- **Charcoal**: `#171717`
- **Abu-abu**: `#B8B8B8`
- **Putih**: `#FFFFFF`
- **Putih Hangat**: `#F7F5EF`

### Data Legalitas Perusahaan (Terverifikasi dari Dokumen Resmi GPC)
- **Nama Perusahaan**: PT. Golden Phi Construction
- **Alamat Kantor**: Jl. Simbang 1 No.45, Kel. Kaliabang Tengah, Kec. Bekasi Utara, Kota Bekasi
- **Email**: goldenphiconstruction@gmail.com
- **Akta Pendirian**: No. AHU-542.AH.02.01. Tahun 2011 / Asep Heryanto. SH, MKn
- **Pengesahan Kemenkumham**: No. AHU-0024066.AH.01.01. TAHUN 2024
- **Surat Keterangan Terdaftar (SKT)**: No.S-7423/KT/KPP.330403/2024
- **Surat Pengukuhan Kena Pajak (SPPKP)**: No. S-456/PKP/KPP.330403/2024
- **NPWP Perusahaan**: `20.936.332.4-407.000`
- **NIB (Nomor Induk Berusaha)**: `1604240032594`

---

## 2. Struktur Direktori Proyek

```
/
├── .env.example                       # Contoh konfigurasi Supabase dan environment
├── index.html                         # Entry point HTML dengan metadata SEO dan Google Fonts
├── metadata.json                      # Metadata AI Studio
├── package.json                       # Dependencies & script Next.js/Vite
├── README.md                          # Panduan instalasi dan deployment lengkap
├── supabase/
│   └── schema.sql                     # SQL DDL lengkap, RLS Policies, dan initial seed data
└── src/
    ├── assets/
    │   └── images/                    # Asset foto arsitektur resolusi tinggi
    ├── components/
    │   ├── Footer.tsx                 # Footer resmi dengan data legalitas GPC
    │   ├── GPCLogo.tsx                # Vektor logo resmi heksagon & simbol isometrik
    │   ├── ImageLightbox.tsx          # Viewer modal foto resolusi penuh
    │   ├── Navbar.tsx                 # Top navigation bar
    │   └── ToastNotification.tsx      # Notifikasi responsif real-time
    ├── context/
    │   └── DataContext.tsx            # State management, realtime listener & persistence
    ├── lib/
    │   ├── initialData.ts             # Data bawaan resmi GPC dan proyek mewah
    │   └── supabaseClient.ts          # Inisialisasi Supabase client & dynamic switcher
    ├── pages/
    │   ├── AboutPage.tsx              # Halaman Tentang Kami, Sejarah & Legalitas
    │   ├── ContactPage.tsx            # Form konsultasi & integrasi WhatsApp
    │   ├── HomePage.tsx               # Beranda mewah dengan hero & statistik real-time
    │   ├── PortfolioPage.tsx          # Galeri proyek dengan filter, cari & lightbox
    │   ├── ProjectDetailPage.tsx      # Halaman detail proyek, sebelum/sesudah & RAB CTA
    │   ├── ReportsPage.tsx            # Laporan mutu publik & unduh dokumen
    │   ├── ServicesPage.tsx           # Layanan rancang bangun, interior, renovasi & MEP
    │   └── admin/
    │       ├── AdminCompanyProfile.tsx# Live editor profil & data legalitas
    │       ├── AdminDeploymentGuide.tsx # Panduan interaktif Supabase & Vercel
    │       ├── AdminLayout.tsx        # Shell sidebar dashboard admin
    │       ├── AdminLoginPage.tsx     # Autentikasi admin terproteksi
    │       ├── AdminOverview.tsx      # Ringkasan KPI proyek & aktivitas terbaru
    │       ├── AdminProjectForm.tsx   # Form CRUD proyek & upload foto
    │       ├── AdminProjects.tsx      # Tabel manajemen proyek rumah
    │       ├── AdminReports.tsx       # Manajemen laporan mutu & dokumen
    │       └── AdminServices.tsx      # Manajemen bidang layanan konstruksi
    ├── types/
    │   └── database.ts                # TypeScript interface seluruh skema data
    ├── App.tsx                        # Router utama aplikasi
    ├── index.css                      # Tailwind styling & variabel emas luxury
    └── main.tsx                       # Bootstrap React
```

---

## 3. Langkah Instalasi Lokal (Development)

1. **Clone repository & masuk ke direktori**:
   ```bash
   git clone <repo-url>
   cd golden-phi-construction
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Buat file `.env.local`** (atau sesuaikan `.env`):
   ```bash
   cp .env.example .env.local
   ```
   Isi dengan kredensial Supabase Anda:
   ```env
   VITE_SUPABASE_URL="https://your-project-id.supabase.co"
   VITE_SUPABASE_ANON_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
   ```

4. **Jalankan local development server**:
   ```bash
   npm run dev
   ```
   Aplikasi akan berjalan di `http://localhost:3000`.

---

## 4. Konfigurasi Database Supabase

1. Buka [Supabase Dashboard](https://supabase.com).
2. Buat proyek baru (*New Project*), beri nama **golden-phi-construction**.
3. Buka menu **SQL Editor**, buka file `supabase/schema.sql` pada repository ini, salin seluruh kodenya, tempel di SQL Editor dan klik **Run**.
4. Skema akan membuat tabel:
   - `profiles` (User role access control)
   - `company_profile` (Profil tunggal perusahaan)
   - `projects` (Data proyek rumah & status)
   - `project_images` (Galeri foto terurut)
   - `services` (Layanan konstruksi)
   - `reports` (Laporan mutu publik & BAST)
5. Buka menu **Storage**, buat 2 bucket:
   - `project-media`: Tandai sebagai **Public bucket**
   - `reports-docs`: Tandai sebagai **Private bucket**
6. Untuk membuat akun admin pertama:
   - Masuk ke **Authentication** -> **Users** -> **Add User**.
   - Masukkan email: `admin@goldenphi.com` dan kata sandi Anda.
   - Buka SQL Editor dan jalankan query:
     ```sql
     INSERT INTO public.profiles (id, email, full_name, role)
     VALUES ('<UID_DARI_USER_AUTH>', 'admin@goldenphi.com', 'Admin GPC', 'admin')
     ON CONFLICT (id) DO UPDATE SET role = 'admin';
     ```

---

## 5. Panduan Deployment ke Vercel

1. Push source code ke GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: PT Golden Phi Construction luxury web app"
   git remote add origin https://github.com/<username>/golden-phi-construction.git
   git push -u origin main
   ```
2. Buka [Vercel](https://vercel.com) dan login.
3. Klik **Add New...** -> **Project**.
4. Pilih repository `golden-phi-construction` dari daftar GitHub Anda.
5. Pada menu **Environment Variables**, masukkan:
   - `VITE_SUPABASE_URL` = `https://your-project-id.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `eyJhbGciOiJIUzI1NiIsInR5c...`
6. Klik tombol **Deploy**.
7. Dalam 1-2 menit, website resmi PT Golden Phi Construction akan live di internet dengan sertifikat SSL gratis!

---

## 6. Kredensial Login Admin Default (Demo Mode)

- **URL Login Admin**: `/admin/login` (atau klik tautan *Portal Admin* di footer)
- **Email**: `admin@goldenphi.com`
- **Password**: `GpcAdmin2026!`
