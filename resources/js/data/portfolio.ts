import type { Locale } from '@/lib/locale';

type PortfolioText = {
    /** e.g. "Website · Laravel + React" */
    category: string;
    /** One sentence: the client's problem and the result. */
    summary: string;
    /** Optional short case-study points: what was built and why. */
    highlights?: string[];
};

export type PortfolioItem = Record<Locale, PortfolioText> & {
    title: string;
    /** Set when data/case-studies.ts has a longer story for this item. */
    slug?: string;
    /** Path under /public, e.g. /images/portfolio/toko-kue.jpg */
    image: string;
    url?: string;
    /** Address of a product that is not live yet: shown as text, never linked. */
    comingSoon?: string;
};

// The Portfolio section and its nav link only appear once this list has items.
export const portfolio: PortfolioItem[] = [
    {
        title: 'Monshika',
        slug: 'monshika',
        image: '/images/portfolio/monshika.webp',
        url: 'https://github.com/Irana06/monshika',
        id: {
            category: 'Aplikasi Mobile · Flutter',
            summary:
                'Produk Miravatech: aplikasi keuangan pribadi yang datanya tetap di HP, bisa dipakai offline, dengan backup terenkripsi ke Google Drive.',
            highlights: [
                'Data di SQLite dalam HP, tetap jalan tanpa internet',
                'Backup terenkripsi AES-256 ke Google Drive milik pengguna',
                'Kurs 200+ mata uang, emas, dan kripto; 8 widget Android',
            ],
        },
        en: {
            category: 'Mobile App · Flutter',
            summary:
                'A Miravatech product: a personal finance app that keeps its data on the phone, works offline, and backs up encrypted to Google Drive.',
            highlights: [
                'Data in SQLite on the phone, works without internet',
                "AES-256 encrypted backup to the user's own Google Drive",
                'Rates for 200+ currencies, gold and crypto; 8 Android widgets',
            ],
        },
    },
    {
        title: 'Otosora',
        slug: 'otosora',
        image: '/images/portfolio/otosora.webp',
        id: {
            category: 'Aplikasi Mobile · Flutter',
            summary:
                'Produk Miravatech: pemutar musik Android tanpa iklan yang menggabungkan lagu di HP, streaming, dan unduhan dalam satu aplikasi.',
            highlights: [
                'Streaming YouTube Music, radio dari lagu, impor playlist YouTube & Spotify',
                'Unduh dari banyak situs lewat menu Bagikan, lengkap dengan metadata dan cover',
                'Equalizer, sleep timer, lirik, smart playlist, dan statistik dengar',
            ],
        },
        en: {
            category: 'Mobile App · Flutter',
            summary:
                'A Miravatech product: an ad-free Android music player that brings songs on the phone, streaming and downloads into one app.',
            highlights: [
                'YouTube Music streaming, song radio, YouTube & Spotify playlist import',
                'Downloads from many sites through the Share menu, with metadata and cover art',
                'Equalizer, sleep timer, lyrics, smart playlists and listening stats',
            ],
        },
    },
    {
        title: 'FinSight',
        image: '/images/portfolio/finsight.webp',
        comingSoon: 'finsight.miravatech.dev',
        id: {
            category: 'Aplikasi Web',
            summary:
                'Produk Miravatech berikutnya: aplikasi untuk mengatur keuangan pribadi dan keluarga di satu tempat.',
            highlights: [
                'Dompet, anggaran, dan target tabungan dalam satu tampilan',
                'Foto struk dibaca otomatis menjadi catatan belanja',
                'Dompet keluarga yang dikelola bersama',
            ],
        },
        en: {
            category: 'Web App',
            summary:
                'The next Miravatech product: an app to manage personal and family finances in one place.',
            highlights: [
                'Wallets, budgets and savings goals in one view',
                'Receipt photos read automatically into expense records',
                'Family wallets managed together',
            ],
        },
    },
    {
        title: 'founder.miravatech.dev',
        slug: 'founder-portfolio',
        image: '/images/portfolio/founder-portfolio.webp',
        url: 'https://founder.miravatech.dev',
        id: {
            category: 'Website · React',
            summary:
                'Portofolio pribadi dengan terminal interaktif, di-hosting sendiri di home server lewat Cloudflare Tunnel.',
            highlights: [
                'Terminal yang benar-benar bisa diketik, diagram alur ala BPMN',
                'Satu file data untuk semua konten dan halaman CV',
                'Server di rumah, tanpa port terbuka, lewat Cloudflare Tunnel',
            ],
        },
        en: {
            category: 'Website · React',
            summary:
                'A personal portfolio with an interactive terminal, self-hosted on a home server through Cloudflare Tunnel.',
            highlights: [
                'A terminal you can actually type in, BPMN-style flow diagrams',
                'One data file for all content and the CV page',
                'Home server with no open ports, through Cloudflare Tunnel',
            ],
        },
    },
    {
        title: 'cofounder.miravatech.dev',
        slug: 'cofounder-portfolio',
        image: '/images/portfolio/cofounder-portfolio.webp',
        url: 'https://cofounder.miravatech.dev',
        id: {
            category: 'Website · Next.js',
            summary:
                'Portofolio pribadi Lumiva, software engineer dan cofounder Miravatech, dengan nuansa Jepang di setiap bagiannya.',
            highlights: [
                'Dibangun dengan Next.js 16 dan Tailwind CSS 4',
                'Tema terang dan gelap, dengan CV yang bisa diunduh',
                'Proyek pilihan di bidang kesehatan, keuangan, dan open source',
            ],
        },
        en: {
            category: 'Website · Next.js',
            summary:
                'The personal portfolio of Lumiva, software engineer and Miravatech cofounder, with Japanese touches throughout.',
            highlights: [
                'Built with Next.js 16 and Tailwind CSS 4',
                'Light and dark themes, with a downloadable CV',
                'Selected projects in health, finance and open source',
            ],
        },
    },
];
