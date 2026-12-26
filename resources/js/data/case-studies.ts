import type { Locale } from '@/lib/locale';

type CaseStudyText = {
    sections: { heading: string; text: string }[];
};

export type CaseStudy = Record<Locale, CaseStudyText> & {
    tools: string[];
};

/**
 * Longer stories behind the portfolio items, by slug. Only facts that can be checked in the
 * project itself: add a results section when there are real results to report.
 * The slugs are also listed in config/miravatech.php, for the routes and the sitemap.
 */
export const caseStudies: Record<string, CaseStudy> = {
    monshika: {
        tools: ['Flutter', 'Riverpod', 'Drift (SQLite)', 'Google Drive API'],
        id: {
            sections: [
                {
                    heading: 'Mencatat dalam hitungan detik',
                    text: 'Transaksi bisa ditulis sebagai teks biasa, misalnya “kopi 25rb” atau “gojek 18.500 ovo”. Nominal, kategori, dan dompetnya dikenali otomatis. Dengan 8 widget Android, pengeluaran juga bisa dicatat dari layar utama tanpa membuka aplikasi.',
                },
                {
                    heading: 'Rencana, bukan hanya catatan',
                    text: 'Budget per kategori, target tabungan, utang dan piutang, langganan, dan cicilan ada di satu aplikasi. Setiap hari pengguna bisa melihat berapa yang masih aman dibelanjakan.',
                },
                {
                    heading: 'Data tetap milik pengguna',
                    text: 'Semua data disimpan di dalam HP, jadi aplikasi tetap jalan tanpa internet. Backup bersifat opsional: dienkripsi AES-256 dengan sandi, lalu disimpan ke Google Drive milik pengguna sendiri. Aplikasi bisa dikunci dengan PIN, sidik jari, atau wajah.',
                },
            ],
        },
        en: {
            sections: [
                {
                    heading: 'Recording takes seconds',
                    text: 'You can type a transaction as plain text, such as “kopi 25rb” (coffee, 25 thousand Rupiah). The amount, category and wallet are recognised automatically. With 8 Android widgets, you can also record spending from the home screen without opening the app.',
                },
                {
                    heading: 'Planning as well as recording',
                    text: 'Budgets per category, savings goals, debts and loans, subscriptions and instalments are in one app. Every day it shows how much is still safe to spend.',
                },
                {
                    heading: 'The data stays with the user',
                    text: "All data is stored on the phone, so the app works without internet. Backup is optional: it is encrypted with AES-256 and a password, then saved to the user's own Google Drive. The app can be locked with a PIN, fingerprint or face.",
                },
            ],
        },
    },
    otosora: {
        tools: ['Flutter', 'Android'],
        id: {
            sections: [
                {
                    heading: 'Semua lagu di satu tempat',
                    text: 'Otosora memutar lagu yang tersimpan di HP dan streaming dari YouTube Music dalam aplikasi yang sama. Radio bisa dimulai dari satu lagu, dan playlist YouTube atau Spotify bisa diimpor.',
                },
                {
                    heading: 'Unduhan yang langsung rapi',
                    text: 'Unduhan dimulai lewat menu Bagikan di Android. Metadata dan cover diisi otomatis, jadi lagu baru langsung tertata di koleksi.',
                },
                {
                    heading: 'Untuk didengarkan setiap hari',
                    text: 'Ada equalizer, sleep timer, lirik, smart playlist, dan statistik dengar, tanpa iklan. Aplikasinya dirilis sebagai APK untuk tiga jenis prosesor Android.',
                },
            ],
        },
        en: {
            sections: [
                {
                    heading: 'All your songs in one place',
                    text: 'Otosora plays songs stored on the phone and streams from YouTube Music in the same app. You can start a radio from one song, and import YouTube or Spotify playlists.',
                },
                {
                    heading: 'Downloads that arrive tidy',
                    text: 'Downloads start from the Share menu on Android. Metadata and cover art are filled in automatically, so new songs are sorted in the library right away.',
                },
                {
                    heading: 'Made for daily listening',
                    text: 'It has an equalizer, sleep timer, lyrics, smart playlists and listening stats, without ads. The app is released as an APK for three types of Android processor.',
                },
            ],
        },
    },
    'founder-portfolio': {
        tools: ['React', 'Vite', 'TypeScript', 'Tailwind CSS', 'GSAP'],
        id: {
            sections: [
                {
                    heading: 'Terminal yang menjawab',
                    text: 'Pengunjung bisa mengetik perintah di terminal pada halaman depan. Jawabannya diambil dari data yang sama dengan isi halaman, jadi keduanya selalu cocok.',
                },
                {
                    heading: 'Satu file untuk semua isi',
                    text: 'Profil, project, pengalaman, dan sertifikat ditulis di satu file data. Halaman CV dibuat dari file yang sama dan siap dicetak. Bagian yang datanya kosong tidak ditampilkan.',
                },
                {
                    heading: 'Berjalan di server sendiri',
                    text: 'Situs ini di-hosting di home server dan terhubung ke internet lewat Cloudflare Tunnel, tanpa membuka port di jaringan rumah.',
                },
            ],
        },
        en: {
            sections: [
                {
                    heading: 'A terminal that answers',
                    text: 'Visitors can type commands into a terminal on the front page. The answers come from the same data as the page itself, so the two always match.',
                },
                {
                    heading: 'One file for all content',
                    text: 'The profile, projects, experience and certificates are written in one data file. The CV page is made from the same file and is ready to print. Sections without data are not shown.',
                },
                {
                    heading: 'Running on its own server',
                    text: 'The site is hosted on a home server and reaches the internet through Cloudflare Tunnel, with no open ports on the home network.',
                },
            ],
        },
    },
    'cofounder-portfolio': {
        tools: ['Next.js 16', 'Tailwind CSS 4'],
        id: {
            sections: [
                {
                    heading: 'Nuansa Jepang yang konsisten',
                    text: 'Sentuhan Jepang dipakai di setiap bagian halaman, dengan tema terang dan gelap.',
                },
                {
                    heading: 'Pekerjaan yang mudah dilihat',
                    text: 'Halaman ini menampilkan project pilihan di bidang kesehatan, keuangan, dan open source. CV-nya bisa langsung diunduh.',
                },
            ],
        },
        en: {
            sections: [
                {
                    heading: 'A consistent Japanese character',
                    text: 'Japanese touches run through every part of the page, in both a light and a dark theme.',
                },
                {
                    heading: 'Work that is easy to find',
                    text: 'The page shows selected projects in health, finance and open source. The CV can be downloaded directly.',
                },
            ],
        },
    },
};
