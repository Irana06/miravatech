import { Head, usePage } from '@inertiajs/react';
import { Container } from '@/components/landing/primitives';
import { useLocale } from '@/lib/locale';

const copy = {
    id: {
        title: 'Kebijakan privasi',
        description:
            'Data apa yang disimpan website Miravatech, untuk apa, berapa lama, dan cara meminta penghapusannya.',
        sections: [
            {
                heading: 'Data yang kami simpan',
                text: 'Saat Anda mengirim formulir kontak, kami menyimpan nama, alamat email, layanan yang dipilih, dan isi pesan Anda. Jika Anda menghubungi kami lewat WhatsApp atau media sosial, kami bisa mencatat nama, nomor atau email, dan kebutuhan Anda. Kami juga menyimpan catatan pembicaraan agar bisa menindaklanjutinya. Ulasan yang Anda tulis setelah project selesai hanya kami tampilkan dengan izin Anda. Alamat IP dan jenis browser tercatat sementara di sesi dan log server, untuk keamanan dan membatasi spam.',
            },
            {
                heading: 'Untuk apa',
                text: 'Hanya untuk menjawab pesan Anda dan membahas project yang Anda ajukan. Data tidak dijual dan tidak dipakai untuk iklan.',
            },
            {
                heading: 'Siapa yang menerimanya',
                text: 'Tim Miravatech. Pesan juga dikirim ke kotak surat kami di Lark Mail, dan website ini dilayani lewat Cloudflare, yang mengukur jumlah kunjungan. Tombol WhatsApp membuka WhatsApp, dengan kebijakan privasinya sendiri.',
            },
            {
                heading: 'Berapa lama',
                text: 'Data di website terhapus otomatis 12 bulan setelah kontak terakhir dengan Anda. Jika Anda menjadi klien, data itu kami simpan bersama riwayat project. Salinan di email kami simpan selama masih diperlukan untuk membahas project Anda.',
            },
            {
                heading: 'Cookie',
                text: 'Website ini memakai cookie yang diperlukan agar halaman berjalan, tanpa cookie iklan.',
            },
        ],
        rights: 'Melihat atau menghapus data Anda',
        request: 'Kirim permintaan ke',
        viaWhatsapp: 'Kirim permintaan lewat WhatsApp',
        outcome:
            'Kami akan mengirim salinan data Anda atau menghapusnya dari website dan email.',
        since: 'Berlaku sejak 27 Desember 2026.',
    },
    en: {
        title: 'Privacy policy',
        description:
            'What the Miravatech website stores, why, for how long, and how to have it deleted.',
        sections: [
            {
                heading: 'What we store',
                text: 'When you send the contact form, we store your name, email address, the service you chose and your message. If you contact us on WhatsApp or social media, we may record your name, number or email, and what you need. We also keep notes of our conversations so we can follow up. A review you write after your project is finished is only published with your permission. Your IP address and browser type are recorded for a limited time in the session and server logs, for security and to limit spam.',
            },
            {
                heading: 'What we use it for',
                text: 'Only to answer your message and discuss the project you asked about. We do not sell your data or use it for advertising.',
            },
            {
                heading: 'Who receives it',
                text: 'The Miravatech team. Messages are also sent to our Lark Mail mailbox, and this website is delivered through Cloudflare, which counts visits. The WhatsApp buttons open WhatsApp, which has its own privacy policy.',
            },
            {
                heading: 'How long we keep it',
                text: 'Data on the website is deleted automatically 12 months after our last contact with you. If you become a client, we keep it with the project history. We keep email copies for as long as we need them to discuss your project.',
            },
            {
                heading: 'Cookies',
                text: 'This website uses the cookies it needs to work, and no advertising cookies.',
            },
        ],
        rights: 'See or delete your data',
        request: 'Send your request to',
        viaWhatsapp: 'Send your request on WhatsApp',
        outcome:
            'We will send you a copy of your data or delete it from the website and our email.',
        since: 'In effect since 27 December 2026.',
    },
};

export default function Privacy() {
    const { contact } = usePage().props;
    const t = copy[useLocale()];

    return (
        <>
            <Head title={t.title}>
                <meta
                    head-key="description"
                    name="description"
                    content={t.description}
                />
            </Head>

            <Container className="flex max-w-[760px] flex-col gap-12 py-16 sm:py-24">
                <h1 className="font-display text-[40px] leading-[1.05] font-light tracking-[-0.04em] sm:text-[64px]">
                    {t.title}
                </h1>

                <div className="text-ink-soft [&_h2]:text-ink flex flex-col gap-10 text-[16px] leading-[1.8] [&_h2]:pb-3 [&_h2]:text-[22px] [&_h2]:font-normal [&_h2]:tracking-[-0.02em]">
                    {t.sections.map(({ heading, text }) => (
                        <section key={heading}>
                            <h2>{heading}</h2>
                            <p>{text}</p>
                        </section>
                    ))}
                    <section>
                        <h2>{t.rights}</h2>
                        <p>
                            {contact.email ? (
                                <>
                                    {t.request}{' '}
                                    <a
                                        href={`mailto:${contact.email}`}
                                        className="text-ai underline underline-offset-4"
                                    >
                                        {contact.email}
                                    </a>
                                </>
                            ) : (
                                t.viaWhatsapp
                            )}
                            . {t.outcome}
                        </p>
                    </section>
                    <p className="text-ink-muted border-line border-t pt-6 text-[14px]">
                        {t.since}
                    </p>
                </div>
            </Container>
        </>
    );
}
