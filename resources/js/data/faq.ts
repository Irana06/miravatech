import type { Locale } from '@/lib/locale';

export type FaqItem = {
    question: string;
    answer: string;
};

// Answers with a [BRACKETED] part are hidden on the site until the real policy is filled in.
export const faq: Record<Locale, FaqItem[]> = {
    id: [
        {
            question: 'Berapa lama waktu pengerjaannya?',
            answer: 'Tergantung paket dan fitur. Estimasi waktu yang pasti diberikan di tahap Rancang, sebelum pengerjaan dimulai, dan progresnya bisa Anda pantau lewat halaman Cek Status.',
        },
        {
            question: 'Bagaimana sistem pembayarannya?',
            answer: 'DP 50% sebelum pengerjaan dimulai, pelunasan 50% setelah project selesai dan sebelum online atau serah terima. Paket Maintenance dibayar di awal setiap bulan.',
        },
        {
            question: 'Apakah harga sudah termasuk domain & hosting?',
            answer: 'Rinciannya dibahas saat diskusi brief, karena tergantung kebutuhan. Kami bisa bantu memilih dan menyiapkan domain, hosting, atau server yang sesuai, termasuk SSL dan deploy.',
        },
        {
            question: 'Berapa kali saya bisa minta revisi?',
            answer: 'Ume 2 kali, Take 3 kali, dan Matsu disepakati bersama di tahap Rancang. Perubahan di luar itu dihitung sebagai pekerjaan tambahan, dengan harga yang disampaikan dulu sebelum dikerjakan.',
        },
        {
            question: 'Apakah source code diserahkan ke saya?',
            answer: 'Bisa. Setelah project selesai ada dua pilihan: dirawat Miravatech lewat paket Maintenance (website tetap online di server kami, update dan backup diurus), atau serah terima penuh berupa source code, database, dan akses server beserta panduan singkat. Mulai dengan Maintenance pun tetap bisa minta serah terima kapan saja.',
        },
        {
            question: 'Apakah ada garansi?',
            answer: 'Ada. Bug yang muncul dalam 30 hari setelah website atau aplikasi online diperbaiki gratis, selama penyebabnya bukan perubahan dari pihak lain.',
        },
        {
            question: 'Bisa bantu merawat website yang sudah ada?',
            answer: 'Bisa. Lewat layanan Maintenance, website atau aplikasi yang sudah berjalan bisa dipantau, di-backup, dan diperbarui secara berkala.',
        },
    ],
    en: [
        {
            question: 'How long does it take?',
            answer: 'It depends on the package and features. You get a firm time estimate in the Design step, before work starts, and you can follow the progress on the Project Status page.',
        },
        {
            question: 'How does payment work?',
            answer: '50% before work starts and 50% when the project is finished, before launch or handover. Maintenance packages are paid at the start of each month.',
        },
        {
            question: 'Does the price include a domain and hosting?',
            answer: 'We settle the details when we discuss your brief, because it depends on what you need. We can help you choose and set up the right domain, hosting or server, including SSL and deployment.',
        },
        {
            question: 'How many revisions can I ask for?',
            answer: '2 with Ume, 3 with Take, and for Matsu we agree on it in the Design step. Changes beyond that count as extra work, and we tell you the price before starting.',
        },
        {
            question: 'Do I get the source code?',
            answer: 'Yes, if you want it. When the project is done you have two choices. Miravatech looks after it with a Maintenance package: your website stays online on our servers, with updates and backups taken care of. Or you get a full handover of the source code, database and server access, with a short guide. If you start with Maintenance, you can still ask for a handover at any time.',
        },
        {
            question: 'Is there a warranty?',
            answer: 'Yes. We fix bugs that appear within 30 days after launch for free, as long as they were not caused by changes someone else made.',
        },
        {
            question: 'Can you look after a website I already have?',
            answer: 'Yes. With our Maintenance service we monitor, back up and regularly update a website or app that is already running.',
        },
    ],
};
