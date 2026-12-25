import { Head, usePage } from '@inertiajs/react';
import { Container } from '@/components/landing/primitives';

export default function Privacy() {
    const { contact } = usePage().props;

    return (
        <>
            <Head title="Kebijakan Privasi">
                <meta
                    head-key="description"
                    name="description"
                    content="Data apa yang disimpan website Miravatech, untuk apa, berapa lama, dan cara meminta penghapusannya."
                />
            </Head>

            <Container className="flex max-w-[760px] flex-col gap-12 py-16 sm:py-24">
                <h1 className="font-display text-[40px] leading-[1.05] font-light tracking-[-0.04em] sm:text-[64px]">
                    Kebijakan privasi
                </h1>

                <div className="text-ink-soft [&_h2]:text-ink flex flex-col gap-10 text-[16px] leading-[1.8] [&_h2]:pb-3 [&_h2]:text-[22px] [&_h2]:font-normal [&_h2]:tracking-[-0.02em]">
                    <section>
                        <h2>Data yang kami simpan</h2>
                        <p>
                            Saat Anda mengirim formulir kontak, kami menyimpan
                            nama, alamat email, layanan yang dipilih, dan isi
                            pesan Anda. Alamat IP dan jenis browser tercatat
                            sementara di sesi dan log server, untuk keamanan dan
                            membatasi spam.
                        </p>
                    </section>
                    <section>
                        <h2>Untuk apa</h2>
                        <p>
                            Hanya untuk menjawab pesan Anda dan membahas project
                            yang Anda ajukan. Data tidak dijual dan tidak
                            dipakai untuk iklan.
                        </p>
                    </section>
                    <section>
                        <h2>Siapa yang menerimanya</h2>
                        <p>
                            Tim Miravatech. Pesan juga dikirim ke kotak surat
                            kami di Lark Mail, dan website ini dilayani lewat
                            Cloudflare, yang mengukur jumlah kunjungan. Tombol
                            WhatsApp membuka WhatsApp, dengan kebijakan
                            privasinya sendiri.
                        </p>
                    </section>
                    <section>
                        <h2>Berapa lama</h2>
                        <p>
                            Pesan di website terhapus otomatis setelah 12 bulan.
                            Salinan di email kami simpan selama masih diperlukan
                            untuk membahas project Anda.
                        </p>
                    </section>
                    <section>
                        <h2>Cookie</h2>
                        <p>
                            Website ini memakai cookie yang diperlukan agar
                            halaman berjalan, tanpa cookie iklan.
                        </p>
                    </section>
                    <section>
                        <h2>Melihat atau menghapus data Anda</h2>
                        <p>
                            Kirim permintaan
                            {contact.email ? (
                                <>
                                    {' '}
                                    ke{' '}
                                    <a
                                        href={`mailto:${contact.email}`}
                                        className="text-ai underline underline-offset-4"
                                    >
                                        {contact.email}
                                    </a>
                                </>
                            ) : (
                                ' lewat WhatsApp'
                            )}
                            . Kami akan mengirim salinan data Anda atau
                            menghapusnya dari website dan email.
                        </p>
                    </section>
                    <p className="text-ink-muted border-line border-t pt-6 text-[14px]">
                        Berlaku sejak 26 Desember 2026.
                    </p>
                </div>
            </Container>
        </>
    );
}
