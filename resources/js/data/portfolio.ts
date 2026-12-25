export type PortfolioItem = {
    title: string;
    /** e.g. "Website · Laravel + React" */
    category: string;
    /** One sentence: the client's problem and the result. */
    summary: string;
    /** Path under /public, e.g. /images/portfolio/toko-kue.jpg */
    image: string;
    url?: string;
    /** Address of a product that is not live yet: shown as text, never linked. */
    comingSoon?: string;
    /** Optional short case-study points: what was built and why. */
    highlights?: string[];
};

// The Portfolio section and its nav link only appear once this list has items.
export const portfolio: PortfolioItem[] = [
    {
        title: 'Monshika',
        category: 'Aplikasi Mobile · Flutter',
        summary:
            'Produk Miravatech: aplikasi keuangan pribadi yang datanya tetap di HP, bisa dipakai offline, dengan backup terenkripsi ke Google Drive.',
        image: '/images/portfolio/monshika.webp',
        url: 'https://github.com/Irana06/monshika',
        highlights: [
            'Data di SQLite dalam HP, tetap jalan tanpa internet',
            'Backup terenkripsi AES-256 ke Google Drive milik pengguna',
            'Kurs 200+ mata uang, emas, dan kripto; 8 widget Android',
        ],
    },
    {
        title: 'Otosora',
        category: 'Aplikasi Mobile · Flutter',
        summary:
            'Produk Miravatech: pemutar musik Android tanpa iklan yang menggabungkan lagu di HP, streaming, dan unduhan dalam satu aplikasi.',
        image: '/images/portfolio/otosora.webp',
        highlights: [
            'Streaming YouTube Music, radio dari lagu, impor playlist YouTube & Spotify',
            'Unduh dari banyak situs lewat menu Bagikan, lengkap dengan metadata dan cover',
            'Equalizer, sleep timer, lirik, smart playlist, dan statistik dengar',
        ],
    },
    {
        title: 'FinSight',
        category: 'Aplikasi Web',
        summary:
            'Produk Miravatech berikutnya: aplikasi untuk mengatur keuangan pribadi dan keluarga di satu tempat.',
        image: '/images/portfolio/finsight.webp',
        comingSoon: 'finsight.miravatech.dev',
        highlights: [
            'Dompet, anggaran, dan target tabungan dalam satu tampilan',
            'Foto struk dibaca otomatis menjadi catatan belanja',
            'Dompet keluarga yang dikelola bersama',
        ],
    },
    {
        title: 'founder.miravatech.dev',
        category: 'Website · React',
        summary:
            'Portofolio pribadi dengan terminal interaktif, di-hosting sendiri di home server lewat Cloudflare Tunnel.',
        image: '/images/portfolio/founder-portfolio.webp',
        url: 'https://founder.miravatech.dev',
        highlights: [
            'Terminal yang benar-benar bisa diketik, diagram alur ala BPMN',
            'Satu file data untuk semua konten dan halaman CV',
            'Server di rumah, tanpa port terbuka, lewat Cloudflare Tunnel',
        ],
    },
    {
        title: 'cofounder.miravatech.dev',
        category: 'Website · Next.js',
        summary:
            'Portofolio pribadi Lumiva, software engineer dan cofounder Miravatech, dengan nuansa Jepang di setiap bagiannya.',
        image: '/images/portfolio/cofounder-portfolio.webp',
        url: 'https://cofounder.miravatech.dev',
        highlights: [
            'Dibangun dengan Next.js 16 dan Tailwind CSS 4',
            'Tema terang dan gelap, dengan CV yang bisa diunduh',
            'Proyek pilihan di bidang kesehatan, keuangan, dan open source',
        ],
    },
];
