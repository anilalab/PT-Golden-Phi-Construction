import { CompanyProfile, Project, Report, ServiceItem, MediaImage, AdminUser } from '../types/database';

export const INITIAL_COMPANY_PROFILE: CompanyProfile = {
  name: 'PT. Golden Phi Construction',
  tagline: 'Membangun Ruang, Mewujudkan Impian',
  established_year: 2011,
  short_desc:
    'PT. Golden Phi Construction merupakan perusahan yang bergerak di bidang kontraktor yang memberikan pelayanan pada bidang rancang bangun hunian, perkantoran, renovasi, desain interior, mekanikal, elektrikal dan plambing serta konstruksi gedung lainnya.',
  history:
    'PT. Golden Phi Construction merupakan perusahan yang bergerak di bidang kontraktor yang memberikan pelayanan pada bidang rancang bangun hunian, perkantoran, renovasi, desain interior, mekanikal, elektrikal dan plambing serta konstruksi gedung lainnya.\n\nSebagai perusahaan kontraktor muda yang dapat diandalkan, kami bercita-cita untuk semakin berkembang dengan karya dan inovasi serta membuka wawasan yang lebih kepada generasi muda agar tidak berhenti bermimpi dan berkarya juga trampil dan berdedikasi tinggi untuk mencapai solusi dan hasil akhir yang bernilai.\n\nHormat kami,\nPT Golden Phi Construction',
  vision:
    'Menjadi mitra terpercaya dan terdepan dalam industri kontraktor, membangun masa depan yang berkelanjutan melalui inovasi, dedikasi, dan keahlian yang unggul.',
  mission: [
    'Komitmen pada Kepemimpinan Etis: Kami berkomitmen untuk bertindak dengan integritas dan etika tinggi dalam semua aspek bisnis kami. Kami mengutamakan kejujuran, transparansi, dan keterbukaan dalam hubungan kami dengan pelanggan, mitra, dan anggota tim.',
    'Membangun Kemitraan yang Berkelanjutan: Kami menganggap pelanggan, mitra, dan komunitas sebagai mitra penting dalam perjalanan kami. Kami berusaha untuk membangun hubungan yang berkelanjutan berdasarkan saling percaya, kerjasama, dan nilai tambah yang kami berikan',
    'Memberikan Dampak Positif bagi Masyarakat: Kami mengakui tanggung jawab sosial kami sebagai anggota masyarakat. Melalui proyek-proyek kami, kami berusaha untuk memberikan dampak positif bagi lingkungan dan komunitas di mana kami beroperasi'
  ],
  why_us: [
    {
      title: 'Kualitas Terbaik',
      desc: 'Kami mengutamakan kualitas dalam setiap proyek kami, dengan tim profesional dan bahan terbaik.'
    },
    {
      title: 'Dedikasi Tinggi',
      desc: 'Kami berkomitmen untuk memenuhi atau melebihi harapan pelanggan, dengan mendengarkan kebutuhan mereka dengan cermat.'
    },
    {
      title: 'Keterampilan Multidisiplin',
      desc: 'Kami menawarkan layanan lengkap, termasuk konstruksi, renovasi, dan solusi mekanikal, elektrikal, dan plumbing.'
    },
    {
      title: 'Inovasi Berkelanjutan',
      desc: 'Kami selalu mencari cara baru untuk meningkatkan efisiensi dan keberlanjutan dalam setiap proyek.'
    },
    {
      title: 'Pelayanan Pelanggan yang Luar Biasa',
      desc: 'Kami menyediakan pelayanan ramah, responsif, dan personal kepada setiap pelanggan.'
    },
    {
      title: 'Harga Kompetitif',
      desc: 'Kami menawarkan nilai terbaik dengan harga yang kompetitif.'
    }
  ],
  core_values: [
    {
      title: 'Kualitas Terbaik',
      desc: 'Kami mengutamakan kualitas dalam setiap proyek kami, dengan tim profesional dan bahan terbaik.'
    },
    {
      title: 'Dedikasi Tinggi',
      desc: 'Kami berkomitmen untuk memenuhi atau melebihi harapan pelanggan, dengan mendengarkan kebutuhan mereka dengan cermat.'
    },
    {
      title: 'Keterampilan Multidisiplin',
      desc: 'Kami menawarkan layanan lengkap, termasuk konstruksi, renovasi, dan solusi mekanikal, elektrikal, dan plumbing.'
    },
    {
      title: 'Inovasi Berkelanjutan',
      desc: 'Kami selalu mencari cara baru untuk meningkatkan efisiensi dan keberlanjutan dalam setiap proyek.'
    },
    {
      title: 'Pelayanan Pelanggan yang Luar Biasa',
      desc: 'Kami menyediakan pelayanan ramah, responsif, dan personal kepada setiap pelanggan.'
    },
    {
      title: 'Harga Kompetitif',
      desc: 'Kami menawarkan nilai terbaik dengan harga yang kompetitif.'
    }
  ],
  clients: [
    {
      id: 'client-bni',
      name: 'Bank BNI',
      category: 'Perbankan Nasional',
      subtext: 'Melayani Negeri, Kebanggaan Bangsa'
    },
    {
      id: 'client-honda',
      name: 'HONDA',
      category: 'Otomotif & Manufaktur',
      subtext: 'The Power of Dreams'
    },
    {
      id: 'client-mandiri',
      name: 'Bank Mandiri',
      category: 'Perbankan Nasional',
      subtext: 'Terdepan, Terpercaya, Tumbuh Bersama Anda'
    },
    {
      id: 'client-rs-husada',
      name: 'Rumah Sakit Husada',
      category: 'Fasilitas Kesehatan',
      subtext: 'Sejak 1924'
    },
    {
      id: 'client-sgrs',
      name: 'PT. Swadharma Griyasatya (SGrS)',
      category: 'Pengembang Properti & Gedung',
      subtext: 'Property Development & Facility Management'
    },
    {
      id: 'client-jec',
      name: 'JEC Eye Hospitals and Clinics',
      category: 'Fasilitas Rumah Sakit Khusus Mata',
      subtext: 'Eye Hospitals & Clinics'
    },
    {
      id: 'client-meditar',
      name: 'MEDITAR Health Clinic',
      category: 'Klinik Layanan Kesehatan',
      subtext: 'Health Clinic & Wellness'
    },
    {
      id: 'client-maybank',
      name: 'Maybank',
      category: 'Perbankan Internasional',
      subtext: 'Humanising Financial Services'
    }
  ],
  address: 'Jl. Simbang 1 No.45, Kel. Kaliabang Tengah, Kec. Bekasi Utara, Kota Bekasi',
  email: 'goldenphiconstruction@gmail.com',
  phone: '+62 812-8899-7726',
  whatsapp: '6281288997726',
  maps_url: 'https://maps.google.com/?q=Kaliabang+Tengah+Bekasi+Utara',
  legalities: {
    akta_pendirian: 'No. AHU-542.AH.02.01. Tahun 2011 / Asep Heryanto. SH, MKn',
    pengesahan_menkumham: 'No. AHU-0024066.AH.01.01. TAHUN 2024',
    surat_keterangan_terdaftar: 'No.S-7423/KT/KPP.330403/2024',
    sk_pkp: 'No. S-456/PKP/KPP.330403/2024',
    npwp: '20.936.332.4-407.000',
    nib: '1604240032594'
  },
  socials: {
    instagram: '@goldenphiconstruction',
    linkedin: 'PT Golden Phi Construction',
    youtube: 'Golden Phi Construction Official'
  },
  footer_copyright: '© 2026 PT. Golden Phi Construction. Hak Cipta Dilindungi Undang-Undang.',
  last_updated: '2026-03-28'
};

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'gpc-prj-01',
    title: 'The Golden Crest Villa & Residence',
    slug: 'the-golden-crest-villa-residence',
    category: 'Pembangunan rumah',
    location: 'Sentul Highlands, Bogor',
    year: 2026,
    status: 'Selesai',
    published_status: 'Published',
    short_desc:
      'Pembangunan hunian villa kontemporer modern 3 lantai dengan fasad batu granit hitam, aksen kayu jati, serta infinity pool berpanorama bukit.',
    full_desc:
      'The Golden Crest Villa dirancang dan dibangun dari tanah matang hingga serah terima kunci. Mengusung konsep modern organic luxury, bangunan ini mengoptimalkan pencahayaan alami melalui curtain wall kaca low-e temper serta fasad batu alam basaltic lokal yang dipadukan dengan kisi-kisi louvers logam warna emas khas GPC. Dilengkapi dengan sistem smart lighting, insulasi termal atap, dan kolam renang tanpa batas tepi.',
    cover_image: '/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg',
    gallery_images: [
      '/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80'
    ],
    before_image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?auto=format&fit=crop&w=1200&q=80',
    progress_image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1200&q=80',
    after_image: '/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg',
    land_area: '650 m²',
    building_area: '520 m²',
    client_type: 'Private Residence',
    created_at: '2026-01-15T08:00:00Z',
    updated_at: '2026-03-20T10:30:00Z'
  },
  {
    id: 'gpc-prj-02',
    title: 'Modern Tropical Sanctuary House',
    slug: 'modern-tropical-sanctuary-house',
    category: 'Pembangunan rumah',
    location: 'Kebayoran Baru, Jakarta Selatan',
    year: 2025,
    status: 'Selesai',
    published_status: 'Published',
    short_desc:
      'Rumah tinggal 2 lantai bernuansa tropis modern dengan dinding batu alam andesit hitam bakar, fasad kayu ulin kalimantan, dan courtyard hijau asri.',
    full_desc:
      'Proyek hunian mewah di area eksklusif Jakarta Selatan yang mengedepankan sirkulasi udara silang dan ketenangan privat. Struktur beton bertulang mutu tinggi K-350 dengan waterproofing membran bakar pada seluruh area dak beton. Seluruh kusen menggunakan alumunium thermal break profil eropa dengan kaca laminasi kedap suara.',
    cover_image: '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg',
    gallery_images: [
      '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg',
      'https://images.unsplash.com/photo-1600585152220-90363fe7e115?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600566753376-12c8ab7fb75b?auto=format&fit=crop&w=1600&q=80'
    ],
    before_image: 'https://images.unsplash.com/photo-1590496793929-36417d3117de?auto=format&fit=crop&w=1200&q=80',
    progress_image: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1200&q=80',
    after_image: '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg',
    land_area: '420 m²',
    building_area: '380 m²',
    client_type: 'Private Residence',
    created_at: '2025-05-10T09:00:00Z',
    updated_at: '2025-11-28T14:15:00Z'
  },
  {
    id: 'gpc-prj-03',
    title: 'The Onyx & Gold Grand Salon Interior',
    slug: 'the-onyx-gold-grand-salon-interior',
    category: 'Interior',
    location: 'Menteng, Jakarta Pusat',
    year: 2026,
    status: 'Dalam pengerjaan',
    published_status: 'Published',
    short_desc:
      'Pekerjaan spesialis interior ruang tamu dan ruang keluarga high-ceiling dengan marmer Portoro Gold Italia, aksen kuningan satin, dan tata cahaya arsitektural.',
    full_desc:
      'Transformasi interior total untuk hunian bergengsi di kawasan Menteng. Tim spesialis interior GPC memproduksi bespoke cabinetry dengan veneer ebony macassar, wall paneling dengan list kuningan solid, serta instalasi perapian uap air modern. Pencahayaan diintegrasikan dengan DALI automation system untuk skenario mood malam hari.',
    cover_image: '/src/assets/images/project_interior_luxury_living_1791637175940.jpg',
    gallery_images: [
      '/src/assets/images/project_interior_luxury_living_1791637175940.jpg',
      'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80'
    ],
    land_area: '500 m²',
    building_area: '220 m²',
    client_type: 'Luxury Interior Client',
    created_at: '2026-02-01T10:00:00Z',
    updated_at: '2026-03-25T16:00:00Z'
  },
  {
    id: 'gpc-prj-04',
    title: 'Revitalisasi Fasad & Lanskap Residence 45',
    slug: 'revitalisasi-fasad-lanskap-residence-45',
    category: 'Renovasi rumah',
    location: 'Harapan Indah, Kota Bekasi',
    year: 2025,
    status: 'Selesai',
    published_status: 'Published',
    short_desc:
      'Renovasi total fasad eksterior hunian klasik menjadi arsitektur tropis kontemporer dengan screen louver emas dan kolam refleksi air.',
    full_desc:
      'Renovasi struktural dan arsitektural yang mengubah rumah lama tahun 2000-an menjadi mahakarya modern. Penambahan kantilever baja WF, penguatan kolom utama, pemasangan kisi-kisi alumunium powder coating gold champagne, serta penataan lansekap kolam refleksi dengan pencahayaan LED submerged waterproof.',
    cover_image: '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg',
    gallery_images: [
      '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg',
      'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1600&q=80'
    ],
    before_image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
    progress_image: 'https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?auto=format&fit=crop&w=1200&q=80',
    after_image: '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg',
    land_area: '350 m²',
    building_area: '300 m²',
    client_type: 'Private Residence',
    created_at: '2025-08-14T07:30:00Z',
    updated_at: '2025-12-10T11:00:00Z'
  },
  {
    id: 'gpc-prj-05',
    title: 'The Luminary Penthouse Suite',
    slug: 'the-luminary-penthouse-suite',
    category: 'Interior',
    location: 'SCBD, Jakarta Selatan',
    year: 2026,
    status: 'Perencanaan',
    published_status: 'Draft',
    short_desc:
      'Desain dan pengerjaan interior penthouse 2 lantai dengan konsep open-plan luxury, custom wine cellar, dan master suite berlapis marmer Statuario.',
    full_desc:
      'Proyek draft perencanaan interior eksklusif untuk unit penthouse. Tahap saat ini mencakup finalisasi 3D rendering photorealistic, pemilihan sample slab marmer langsung dari kuari, serta koordinasi mekanikal tata udara VRV.',
    cover_image: 'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600585154363-67eb9e2e2099?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1600&q=80'
    ],
    land_area: '280 m²',
    building_area: '280 m²',
    client_type: 'Penthouse Residence',
    created_at: '2026-03-01T08:00:00Z',
    updated_at: '2026-03-24T09:00:00Z'
  },
  {
    id: 'gpc-prj-bni',
    title: 'Gedung Kantor Cabang & Banking Hall Bank BNI',
    slug: 'gedung-kantor-cabang-banking-hall-bank-bni',
    category: 'Bangunan komersial',
    location: 'Kawasan Bisnis Sudirman, Jakarta Selatan',
    year: 2025,
    status: 'Selesai',
    published_status: 'Published',
    short_desc:
      'Pembangunan arsitektur komersial, banking hall modern, customer service lounge, dan kantor operasional cabang Bank BNI.',
    full_desc:
      'Proyek rancang bangun sipil dan interior fit-out terpadu untuk kantor cabang Bank BNI. Pekerjaan mencakup fasad arsitektur modern berstandar korporat BNI, banking hall luas dengan counter teller ergonomis, emerald priority lounge nasabah prioritas, sistem partisi akustik kedap suara, instalasi HVAC presisi, jaringan data terpusat, serta konstruksi ruang khazanah brankas berstandar keamanan perbankan nasional.',
    cover_image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
    gallery_images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1600&q=80',
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=80'
    ],
    before_image:
      'https://images.unsplash.com/photo-1541888946425-d0fbb18615f3?auto=format&fit=crop&w=1200&q=80',
    progress_image:
      'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80',
    after_image:
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1600&q=80',
    land_area: '1.200 m²',
    building_area: '1.850 m²',
    client_type: 'Bank BNI (PT Bank Negara Indonesia Persero Tbk)',
    created_at: '2025-03-10T08:00:00Z',
    updated_at: '2025-11-20T14:00:00Z'
  }
];

export const INITIAL_SERVICES: ServiceItem[] = [
  {
    id: 'srv-01',
    title: 'Konstruksi & Rancang Bangun Hunian',
    slug: 'konstruksi-rancang-bangun-hunian',
    category_code: 'Building',
    short_desc:
      'Pembangunan rumah tinggal mewah dari persiapan lahan, struktur pondasi beton bertulang hingga serah terima finishing sempurna.',
    full_desc:
      'GPC menangani seluruh siklus pembangunan hunian mewah secara terintegrasi (design & build). Kami memastikan ketahanan struktural gempa, perhitungan beban teknik sipil yang teruji, penggunaan besi beton bersertifikat SNI, serta penyelesaian arsitektur yang presisi dan mewah.',
    features: [
      'Struktur Beton Bertulang Standar K-350 / SNI',
      'Manajemen Proyek & Pengawasan Mutu Harian',
      'Garansi Pemeliharaan Struktur & Kebocoran',
      'Laporan Progres Berkala & Transparansi Anggaran'
    ],
    icon_name: 'Building2',
    image_url: '/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg',
    published_status: 'Published',
    order_num: 1
  },
  {
    id: 'srv-02',
    title: 'Interior Specialist & Custom Craftsmanship',
    slug: 'interior-specialist-craftsmanship',
    category_code: 'Interior Specialist',
    short_desc:
      'Perancangan dan pengerjaan interior eksklusif, bespoke cabinetry, instalasi marmer mewah, dan ceiling arsitektural.',
    full_desc:
      'Sebagai interior specialist, divisi workshop GPC memproduksi custom furniture, panel dinding akustik, walk-in closet mewah, kitchen set ergonomis, serta instalasi marmer import. Kami memadukan material kuningan, kayu solid, kulit, dan kaca dengan presisi milimeter.',
    features: [
      'Bespoke Cabinetry & Woodworking Presisi',
      'Pemasangan & Polishing Marmer Import',
      'Desain Pencahayaan Arsitektural (CRI > 95)',
      'Seleksi Material Mewah Tahan Lembap'
    ],
    icon_name: 'Home',
    image_url: '/src/assets/images/project_interior_luxury_living_1791637175940.jpg',
    published_status: 'Published',
    order_num: 2
  },
  {
    id: 'srv-03',
    title: 'Renovasi & Re-Desain Arsitektur Rumah',
    slug: 'renovasi-re-desain-arsitektur',
    category_code: 'Renovation',
    short_desc:
      'Peningkatan struktur, peremajaan fasad modern, penambahan lantai, dan restrukturisasi tata ruang rumah eksisting.',
    full_desc:
      'Layanan renovasi komprehensif bagi pemilik rumah yang ingin mentransformasi hunian lama menjadi mahakarya modern tanpa harus pindah lokasi. Meliputi perkuatan struktur lama dengan baja WF / carbon fiber, perluasan ruang, peremajaan instalasi pipa dan kabel, serta modernisasi fasad.',
    features: [
      'Audit Kelayakan Struktur Bangunan Lama',
      'Transformasi Fasad Kontemporer & Louvers',
      'Tata Ulang Zoning Ruang Terbuka (Open Concept)',
      'Minim Gangguan Terhadap Lingkungan Sekitar'
    ],
    icon_name: 'Compass',
    image_url: '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg',
    published_status: 'Published',
    order_num: 3
  },
  {
    id: 'srv-04',
    title: 'Mekanikal, Elektrikal & Plumbing (MEP)',
    slug: 'mekanikal-elektrikal-plumbing',
    category_code: 'Electrical & Mechanical',
    short_desc:
      'Perancangan dan instalasi sistem kelistrikan pintar, tata udara central, distribusi air bersih, dan proteksi petir.',
    full_desc:
      'Sistem utilitas adalah urat nadi kenyamanan hunian mewah. GPC memiliki tim teknisi mekanikal dan elektrikal bersertifikat untuk memastikan instalasi kelistrikan aman dari bahaya korsleting, distribusi beban seimbang, pemipaan bebas bocor, serta integrasi sistem smart home.',
    features: [
      'Panel Listrik 3-Phase & Proteksi Surge Arrester',
      'Pemipaan PPR Air Panas & Dingin Bertekanan',
      'Sistem Tata Udara AC VRV/VRF Multi-Split',
      'Penangkal Petir Elektrostatis & Grounding < 1 Ohm'
    ],
    icon_name: 'Zap',
    image_url: '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg',
    published_status: 'Published',
    order_num: 4
  }
];

export const INITIAL_REPORTS: Report[] = [
  {
    id: 'rep-01',
    title: 'Laporan Bulanan Progres & BAST - The Golden Crest Villa',
    month: 3,
    month_name: 'Maret',
    year: 2026,
    period: 'Maret 2026',
    category: 'Laporan Opname & BAST',
    project_id: 'gpc-prj-01',
    project_name: 'The Golden Crest Villa & Residence',
    progress_percentage: 100,
    planned_percentage: 100,
    description:
      'Laporan evaluasi bulanan Maret 2026: Penyelesaian finishing arsitektural 100%, uji kedap air kolam renang infinity pool, uji tekan beton K-350, serta penandatanganan Berita Acara Serah Terima (BAST).',
    published_date: '2026-03-25',
    published_status: 'Published',
    doc_url: '#',
    doc_name: 'GPC-BAST-Maret-2026-Golden-Crest.pdf',
    images: [
      '/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg',
      '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg'
    ],
    created_at: '2026-03-25T10:00:00Z',
    updated_at: '2026-03-25T10:00:00Z'
  },
  {
    id: 'rep-02',
    title: 'Laporan Progres Bulanan - The Onyx & Gold Grand Salon',
    month: 2,
    month_name: 'Februari',
    year: 2026,
    period: 'Februari 2026',
    category: 'Laporan Progres Bulanan',
    project_id: 'gpc-prj-03',
    project_name: 'The Onyx & Gold Grand Salon Interior',
    progress_percentage: 78,
    planned_percentage: 75,
    description:
      'Laporan berkala bulan Februari 2026: Progres pengerjaan custom cabinetry kayu ebony, pemasangan marmer Portoro Gold Italia dinding perapian, serta integrasi modul otomasi tata cahaya DALI.',
    published_date: '2026-02-28',
    published_status: 'Published',
    doc_url: '#',
    doc_name: 'GPC-Progres-Februari-2026-Menteng.pdf',
    images: [
      '/src/assets/images/project_interior_luxury_living_1791637175940.jpg'
    ],
    created_at: '2026-02-28T09:00:00Z',
    updated_at: '2026-02-28T09:00:00Z'
  },
  {
    id: 'rep-03',
    title: 'Laporan Mutu & QC Pondasi Tiang Pancang Sentul',
    month: 1,
    month_name: 'Januari',
    year: 2026,
    period: 'Januari 2026',
    category: 'Laporan Mutu & QC',
    project_id: 'gpc-prj-01',
    project_name: 'The Golden Crest Villa & Residence',
    progress_percentage: 45,
    planned_percentage: 40,
    description:
      'Laporan quality control bulan Januari 2026: Pengujian daya dukung pondasi bore pile, kalibrasi slump test beton ready-mix, dan uji kuat tarik baja tulangan ulir SNI.',
    published_date: '2026-01-30',
    published_status: 'Published',
    doc_url: '#',
    doc_name: 'GPC-QC-Januari-2026-Sentul.pdf',
    images: [
      '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg'
    ],
    created_at: '2026-01-30T11:00:00Z',
    updated_at: '2026-01-30T11:00:00Z'
  },
  {
    id: 'rep-04',
    title: 'Laporan Bulanan Inspeksi Utilitas MEP Kebayoran Baru',
    month: 12,
    month_name: 'Desember',
    year: 2025,
    period: 'Desember 2025',
    category: 'Laporan Mutu & QC',
    project_id: 'gpc-prj-02',
    project_name: 'Modern Tropical Sanctuary House',
    progress_percentage: 100,
    planned_percentage: 100,
    description:
      'Laporan bulanan akhir tahun Desember 2025: Megger test isolasi kabel 3-phase, pressure test 24 jam pipa air bersih PPR 10 bar, serta sertifikasi grounding penangkal petir di bawah 0.8 Ohm.',
    published_date: '2025-12-28',
    published_status: 'Published',
    doc_url: '#',
    doc_name: 'GPC-MEP-Desember-2025-Kebayoran.pdf',
    images: [
      '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg'
    ],
    created_at: '2025-12-28T09:30:00Z',
    updated_at: '2025-12-28T09:30:00Z'
  },
  {
    id: 'rep-05',
    title: 'Laporan Bulanan Keselamatan Kerja & Manpower K3',
    month: 11,
    month_name: 'November',
    year: 2025,
    period: 'November 2025',
    category: 'Laporan K3 & Lapangan',
    project_id: 'gpc-prj-04',
    project_name: 'Revitalisasi Fasad & Lanskap Residence 45',
    progress_percentage: 90,
    planned_percentage: 88,
    description:
      'Laporan pemantauan K3 bulan November 2025: Rekapitulasi 12.000 jam kerja selamat (Zero Accident), inspeksi scaffolding baja, serta audit APD pekerja di area fasad bertingkat.',
    published_date: '2025-11-25',
    published_status: 'Published',
    doc_url: '#',
    doc_name: 'GPC-K3-November-2025.pdf',
    images: [
      '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg'
    ],
    created_at: '2025-11-25T08:00:00Z',
    updated_at: '2025-11-25T08:00:00Z'
  }
];

export const INITIAL_MEDIA_IMAGES: MediaImage[] = [
  {
    id: 'media-01',
    url: '/src/assets/images/hero_luxury_modern_mansion_1791637147192.jpg',
    name: 'Villa Sentul Luxury Mansion Exterior',
    category: 'proyek',
    project_id: 'gpc-prj-01',
    uploaded_at: '2026-03-20',
    size_kb: 420
  },
  {
    id: 'media-02',
    url: '/src/assets/images/project_house_modern_minimalist_1791637161957.jpg',
    name: 'Modern Tropical Sanctuary Residence Kebayoran',
    category: 'proyek',
    project_id: 'gpc-prj-02',
    uploaded_at: '2026-03-21',
    size_kb: 380
  },
  {
    id: 'media-03',
    url: '/src/assets/images/project_interior_luxury_living_1791637175940.jpg',
    name: 'The Onyx & Gold Grand Salon Marble Wall',
    category: 'interior',
    project_id: 'gpc-prj-03',
    uploaded_at: '2026-03-22',
    size_kb: 450
  },
  {
    id: 'media-04',
    url: '/src/assets/images/project_facade_renovation_classic_1791637189886.jpg',
    name: 'Revitalisasi Fasad & Louver Gold Champagne',
    category: 'arsitektur',
    project_id: 'gpc-prj-04',
    uploaded_at: '2026-03-23',
    size_kb: 395
  }
];

export const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: 'usr-01',
    name: 'Anila Esh',
    email: 'anilaesh14@gmail.com',
    role: 'superadmin',
    status: 'active',
    created_at: '2026-03-01'
  },
  {
    id: 'usr-02',
    name: 'Bapak Iryanto',
    email: 'admin@goldenphi.com',
    role: 'superadmin',
    status: 'active',
    created_at: '2026-01-10'
  },
  {
    id: 'usr-03',
    name: 'Manajemen GPC',
    email: 'goldenphiconstruction@gmail.com',
    role: 'admin',
    status: 'active',
    created_at: '2026-01-15'
  }
];


