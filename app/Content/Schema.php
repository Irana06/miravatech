<?php

namespace App\Content;

use App\Models\Lead;
use Illuminate\Support\Str;

/**
 * Every text and image that can be edited under Konten: what each section
 * holds, how it is labelled in the admin and which limits apply. Validation,
 * the editor and the public pages all follow these definitions.
 *
 * @phpstan-import-type FieldDef from Field
 *
 * @phpstan-type SectionDef array{title: string, description: string, group: string, toggle?: bool, notice?: string, fields: array<string, FieldDef>}
 */
class Schema
{
    /** Home page sections in page order. The position decides the number shown next to the heading. */
    public const NUMBERED = ['services', 'process', 'pricing', 'status', 'portfolio', 'about', 'faq'];

    private const SMALL = ['small' => true];

    private const PROJECT = 'project:';

    public static function projectKey(string $slug): string
    {
        return self::PROJECT.$slug;
    }

    /** The slug in a project key, or null for any other section. */
    public static function projectSlug(string $key): ?string
    {
        return Str::startsWith($key, self::PROJECT) ? Str::after($key, self::PROJECT) : null;
    }

    /**
     * @return SectionDef|null
     */
    public static function find(string $key): ?array
    {
        return self::projectSlug($key) !== null ? self::project() : (self::sections()[$key] ?? null);
    }

    /**
     * @return array<string, SectionDef>
     */
    public static function sections(): array
    {
        return [
            'hero' => [
                'title' => 'Hero',
                'description' => 'Bagian paling atas beranda.',
                'group' => 'Halaman depan',
                'fields' => [
                    'lines' => Field::lines('Judul besar', 3, ['min' => 3, 'max' => 40, 'hint' => 'Tepat tiga baris pendek. Titik di akhir ditambahkan otomatis.']),
                    'intro' => Field::area('Pengantar', 500),
                    'audienceLabel' => Field::text('Label audiens', 30),
                    'audience' => Field::text('Audiens', 120),
                    'stackLabel' => Field::text('Label teknologi', 30),
                    'stack' => Field::text('Teknologi', 120),
                    'consult' => Field::text('Tombol konsultasi', 40, self::SMALL),
                    'packages' => Field::text('Tombol paket', 40, self::SMALL),
                    'meaning' => Field::text('Arti nama di bawah logo', 40, self::SMALL),
                ],
            ],
            'services' => [
                'title' => 'Layanan',
                'description' => 'Daftar layanan. Nama layanan di footer mengikuti daftar ini.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'fields' => [
                    'title' => Field::text('Judul'),
                    'intro' => Field::area('Pengantar', 500),
                    'services' => Field::rows('Layanan', 'Layanan', 1, 10, [
                        'title' => Field::text('Nama layanan', 60),
                        'description' => Field::area('Penjelasan', 400),
                        'tags' => Field::lines('Tag', 5, ['max' => 40]),
                        'kanji' => Field::plain('Huruf Jepang', 4, ['optional' => true, 'hint' => 'Hiasan di sisi kanan pada layar lebar.']),
                    ]),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                ],
            ],
            'process' => [
                'title' => 'Proses kerja',
                'description' => 'Langkah kerja dari diskusi sampai serah terima.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'fields' => [
                    'title' => Field::text('Judul'),
                    'steps' => Field::rows('Langkah', 'Langkah', 1, 8, [
                        'title' => Field::text('Nama langkah', 60),
                        'description' => Field::area('Penjelasan', 400),
                        'kanji' => Field::plain('Huruf Jepang', 6),
                        'romaji' => Field::plain('Cara baca', 20),
                    ], ['hint' => 'Satu baris memuat empat langkah. Langkah kelima dan seterusnya turun ke baris kedua.']),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                ],
            ],
            'pricing' => [
                'title' => 'Paket & harga',
                'description' => 'Pengantar bagian paket. Isi paketnya diatur di menu Paket.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'notice' => 'Menyembunyikan bagian ini juga menyembunyikan Setelah project selesai, karena letaknya di dalamnya.',
                'fields' => [
                    'title' => Field::text('Judul'),
                    'intro' => Field::area('Pengantar', 600),
                    'startingPrices' => Field::area('Catatan saat harga tampil', 300),
                    'hiddenPrices' => Field::area('Catatan saat harga disembunyikan', 300),
                    'orderNote' => Field::area('Catatan tombol pesan', 300),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                    'tabs' => Field::text('Nama tab kategori untuk pembaca layar', 60, self::SMALL),
                    'perMonth' => Field::text('Akhiran harga bulanan', 20, self::SMALL),
                    'recommended' => Field::text('Tanda paket unggulan', 30, self::SMALL),
                    'price' => Field::text('Label harga', 30, self::SMALL),
                    'from' => Field::text('Label harga awal', 30, self::SMALL),
                    'custom' => Field::text('Teks harga sesuai brief', 40, self::SMALL),
                    'soon' => Field::text('Teks harga belum tersedia', 40, self::SMALL),
                    'order' => Field::text('Tombol pesan', 50, self::SMALL),
                    'discuss' => Field::text('Tombol diskusi', 50, self::SMALL),
                    'ask' => Field::text('Tombol tanya harga', 50, self::SMALL),
                ],
            ],
            'aftercare' => [
                'title' => 'Setelah project selesai',
                'description' => 'Pilihan perawatan atau serah terima, di bawah daftar paket.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'fields' => [
                    'title' => Field::text('Judul'),
                    'intro' => Field::area('Pengantar', 400),
                    'options' => Field::rows('Pilihan', 'Pilihan', 1, 4, [
                        'title' => Field::text('Nama pilihan', 60),
                        'badge' => Field::text('Tanda di atas nama', 40, ['optional' => true]),
                        'description' => Field::area('Penjelasan', 500),
                        'kanji' => Field::plain('Huruf Jepang', 4, ['optional' => true]),
                    ]),
                ],
            ],
            'status' => [
                'title' => 'Cek status',
                'description' => 'Bagian cek status di beranda, dengan contoh tampilannya.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'fields' => [
                    'title' => Field::text('Judul'),
                    'intro' => Field::area('Pengantar', 500),
                    'exampleTitle' => Field::text('Contoh: nama project', 80),
                    'examplePackage' => Field::text('Contoh: paket', 80),
                    'exampleNote' => Field::text('Contoh: catatan terbaru', 200),
                    'exampleBrief' => Field::text('Contoh: tanggal brief', 20),
                    'exampleDesign' => Field::text('Contoh: tanggal desain', 20),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                    'badge' => Field::text('Tanda contoh', 40, self::SMALL),
                ],
            ],
            'portfolio' => [
                'title' => 'Portofolio',
                'description' => 'Judul bagian portofolio. Projectnya diatur di Daftar project.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'notice' => 'Ulasan klien ada di bagian ini, jadi ikut tersembunyi.',
                'fields' => [
                    'title' => Field::text('Judul'),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                    'clients' => Field::text('Judul ulasan klien', 40, self::SMALL),
                    'soon' => Field::text('Tanda segera hadir', 30, self::SMALL),
                    'story' => Field::text('Link studi kasus', 40, self::SMALL),
                ],
            ],
            'about' => [
                'title' => 'Tentang & tim',
                'description' => 'Cerita singkat, tim, keahlian, dan arti nama. Nama tim juga dipakai di data perusahaan untuk Google.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'fields' => [
                    'title' => Field::text('Judul'),
                    'who' => Field::area('Siapa kami', 600),
                    'name' => Field::area('Tentang nama Miravatech', 400),
                    'team' => Field::rows('Tim', 'Orang', 1, 12, [
                        'name' => Field::plain('Nama', 60),
                        'role' => Field::text('Peran', 60),
                        'url' => Field::url('Link profil', ['optional' => true]),
                    ]),
                    'expertise' => Field::rows('Keahlian', 'Keahlian', 1, 8, [
                        'area' => Field::text('Bidang', 40),
                        'tools' => Field::text('Teknologi', 80),
                    ]),
                    'roots' => Field::rows('Arti nama', 'Suku kata', 1, 5, [
                        'root' => Field::plain('Suku kata', 20),
                        'meaning' => Field::text('Arti', 60),
                        'ja' => Field::plain('Huruf Jepang', 8),
                    ]),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                ],
            ],
            'faq' => [
                'title' => 'FAQ',
                'description' => 'Pertanyaan yang sering diajukan.',
                'group' => 'Halaman depan',
                'toggle' => true,
                'notice' => 'Jawaban soal pembayaran sebaiknya sama dengan syarat pembayaran penawaran di Info perusahaan.',
                'fields' => [
                    'title' => Field::text('Judul'),
                    'intro' => Field::area('Pengantar', 300),
                    'items' => Field::rows('Pertanyaan', 'Pertanyaan', 1, 30, [
                        'question' => Field::text('Pertanyaan', 200),
                        'answer' => Field::area('Jawaban', 1500),
                    ]),
                ],
            ],
            'contact' => [
                'title' => 'Ajakan & formulir kontak',
                'description' => 'Bagian penutup beranda dan formulirnya. Bagian ini selalu tampil.',
                'group' => 'Halaman depan',
                'fields' => [
                    'title' => Field::text('Judul'),
                    'chat' => Field::text('Ajakan WhatsApp', 80),
                    'serviceNames' => Field::group('Pilihan layanan di formulir', [
                        'website' => Field::text('Website', 60),
                        'mobile' => Field::text('Mobile', 60),
                        'server' => Field::text('Server', 60),
                        'recovery' => Field::text('Pemulihan', 60),
                        'integration' => Field::text('Integrasi', 60),
                        'other' => Field::text('Lainnya', 60),
                    ], ['hint' => 'Jenisnya tetap karena prospek dikelompokkan dengan ini. Yang berubah hanya nama yang dilihat pengunjung dan Google.']),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                    'whatsapp' => Field::text('Tombol WhatsApp', 40, self::SMALL),
                    'replyHours' => Field::text('Kalimat jam balasan', 80, ['needs' => ['{jam}'], 'hint' => '{jam} diganti jam kerja dari Info perusahaan.', ...self::SMALL]),
                    'replyWithin' => Field::text('Kalimat balasan dalam hitungan jam', 80, ['needs' => ['{jam}'], 'hint' => 'Dipakai jika jam kerja hanya berisi angka.', ...self::SMALL]),
                    'name' => Field::text('Isian nama', 40, self::SMALL),
                    'service' => Field::text('Isian layanan', 60, self::SMALL),
                    'choose' => Field::text('Pilihan layanan kosong', 40, self::SMALL),
                    'message' => Field::text('Isian pesan', 40, self::SMALL),
                    'hint' => Field::text('Contoh isi pesan', 160, self::SMALL),
                    'submit' => Field::text('Tombol kirim', 40, self::SMALL),
                    'use' => Field::text('Keterangan pemakaian data', 200, self::SMALL),
                    'privacy' => Field::text('Link kebijakan privasi', 40, self::SMALL),
                    'sent' => Field::text('Setelah terkirim: judul', 120, self::SMALL),
                    'reply' => Field::text('Setelah terkirim: penjelasan', 160, self::SMALL),
                    'another' => Field::text('Tombol kirim lagi', 40, self::SMALL),
                    'failed' => Field::text('Galat: gagal terkirim', 250, self::SMALL),
                    'errors' => Field::group('Galat isian', [
                        'name' => Field::text('Nama', 160),
                        'email' => Field::text('Email', 160),
                        'service' => Field::text('Layanan', 160),
                        'messageLong' => Field::text('Pesan terlalu panjang', 160),
                        'message' => Field::text('Pesan terlalu pendek', 160),
                        'throttled' => Field::text('Terlalu sering mengirim', 250),
                    ], self::SMALL),
                ],
            ],
            'company' => [
                'title' => 'Info perusahaan',
                'description' => 'Kontak yang tampil di situs, email, dan penawaran PDF.',
                'group' => 'Situs',
                'notice' => 'Pesan formulir dan pengingat prospek tanpa penanggung jawab dikirim ke email ini.',
                'fields' => [
                    'whatsapp' => Field::plain('Nomor WhatsApp', 20, ['optional' => true, 'pattern' => '/^\+?[0-9]{9,15}$/', 'hint' => 'Hanya angka, misalnya 6281234567890. Kosongkan untuk menyembunyikan.']),
                    'email' => Field::plain('Email', 255, ['email' => true]),
                    'instagram' => Field::plain('Instagram', 31, ['optional' => true, 'pattern' => '/^@?[A-Za-z0-9._]{1,30}$/', 'hint' => 'Nama akun saja, misalnya @miravatech.']),
                    'hours' => Field::text('Jam kerja', 80, ['optional' => true, 'hint' => 'Misalnya Senin-Jumat 09.00-17.00 WIB. Isi angka saja, misalnya 24, untuk "dibalas dalam 24 jam".']),
                    'terms' => Field::area('Syarat pembayaran bawaan di penawaran', 2000, ['hint' => 'Masih bisa diubah di setiap penawaran. Penawaran yang sudah dibuat tidak ikut berubah.']),
                ],
            ],
            'navigation' => [
                'title' => 'Header & footer',
                'description' => 'Menu di atas dan bagian bawah setiap halaman.',
                'group' => 'Situs',
                'fields' => [
                    'menu' => Field::group('Menu', [
                        'layanan' => Field::text('Layanan', 24),
                        'proses' => Field::text('Proses', 24),
                        'paket' => Field::text('Paket', 24),
                        'portofolio' => Field::text('Portofolio', 24),
                        'status' => Field::text('Cek status', 24),
                        'faq' => Field::text('FAQ', 24),
                    ], ['hint' => 'Pakai nama pendek agar menu muat satu baris.']),
                    'consult' => Field::text('Tombol konsultasi', 24),
                    'consultWhatsapp' => Field::text('Tombol konsultasi di menu HP', 40),
                    'footer' => Field::group('Footer', [
                        'about' => Field::area('Tentang singkat', 250),
                        'services' => Field::text('Judul kolom layanan', 24),
                        'portfolio' => Field::text('Link portofolio', 40),
                        'status' => Field::text('Link cek status', 40),
                        'team' => Field::text('Link tentang', 40),
                        'faq' => Field::text('Link FAQ', 40),
                        'contact' => Field::text('Kontak', 24),
                        'privacy' => Field::text('Link kebijakan privasi', 40),
                    ]),
                    'home' => Field::text('Logo untuk pembaca layar', 60, self::SMALL),
                    'nav' => Field::text('Menu untuk pembaca layar', 60, self::SMALL),
                    'openMenu' => Field::text('Tombol menu HP untuk pembaca layar', 40, self::SMALL),
                ],
            ],
            'privacy' => [
                'title' => 'Kebijakan privasi',
                'description' => 'Isi halaman kebijakan privasi.',
                'group' => 'Situs',
                'notice' => 'Sistem menghapus data prospek '.Lead::KEEP_MONTHS.' bulan setelah aktivitas terakhir. Mengubah tulisan di sini tidak mengubah lama penyimpanan itu.',
                'fields' => [
                    'title' => Field::text('Judul', 80),
                    'description' => Field::text('Deskripsi di hasil pencarian', 200),
                    'sections' => Field::rows('Bagian', 'Bagian', 1, 20, [
                        'heading' => Field::text('Judul', 120),
                        'text' => Field::area('Isi', 3000),
                    ]),
                    'rights' => Field::text('Hak pengunjung: judul', 120),
                    'request' => Field::text('Hak pengunjung: sebelum alamat email', 120),
                    'viaWhatsapp' => Field::text('Hak pengunjung: jika email kosong', 120),
                    'outcome' => Field::text('Hak pengunjung: yang kami lakukan', 300),
                    'since' => Field::text('Tanggal berlaku', 80),
                ],
            ],
            'seo' => [
                'title' => 'Teks hasil pencarian',
                'description' => 'Yang tampil di Google dan saat link dibagikan.',
                'group' => 'Situs',
                'fields' => [
                    'title' => Field::text('Judul beranda', 70, ['hint' => 'Nama Miravatech ditambahkan otomatis di belakangnya.']),
                    'description' => Field::text('Deskripsi beranda', 300, ['hint' => 'Google biasanya hanya menampilkan sekitar 160 karakter pertama.']),
                    'shareTitle' => Field::text('Judul saat dibagikan', 90),
                    'shareDescription' => Field::text('Deskripsi saat dibagikan', 200),
                    'business' => Field::text('Deskripsi perusahaan untuk Google', 200),
                    'fallback' => Field::text('Deskripsi cadangan', 300, ['hint' => 'Dipakai jika server tidak sempat menyusun halaman lengkap.', ...self::SMALL]),
                ],
            ],
            'whatsapp' => [
                'title' => 'Pesan WhatsApp',
                'description' => 'Pesan yang sudah terisi saat pengunjung menekan tombol WhatsApp.',
                'group' => 'Situs',
                'fields' => [
                    'consult' => Field::area('Tombol konsultasi', 300),
                    'package' => Field::area('Tombol paket', 300, ['needs' => ['{paket}', '{kategori}'], 'hint' => '{paket} dan {kategori} diganti nama paket yang ditekan. Paket dengan pesan sendiri tetap memakai pesannya.']),
                ],
            ],
            'statusPage' => [
                'title' => 'Halaman cek status & ulasan',
                'description' => 'Halaman yang dibuka klien dengan kode project.',
                'group' => 'Situs',
                'fields' => [
                    'title' => Field::text('Judul'),
                    'intro' => Field::text('Pengantar sebelum contoh kode', 200),
                    'help' => Field::area('Bantuan saat kode tidak ditemukan', 300),
                    'statuses' => Field::group('Nama tahap', [
                        'pending' => Field::text('Brief diterima', 40),
                        'design' => Field::text('Desain', 40),
                        'development' => Field::text('Development', 40),
                        'review' => Field::text('Review', 40),
                        'completed' => Field::text('Selesai', 40),
                        'cancelled' => Field::text('Dibatalkan', 40),
                    ], ['hint' => 'Yang dilihat klien di situs dan email. Nama di admin tetap.']),
                    'cancelled' => Field::area('Pesan project dibatalkan', 300),
                    'review' => Field::group('Formulir ulasan', [
                        'title' => Field::text('Judul', 80),
                        'intro' => Field::area('Pengantar', 300),
                        'quote' => Field::text('Isian ulasan', 60),
                        'name' => Field::text('Isian nama', 60),
                        'role' => Field::text('Isian peran', 60),
                        'consent' => Field::text('Persetujuan tampil', 200),
                        'submit' => Field::text('Tombol kirim', 40),
                        'thanks' => Field::area('Setelah terkirim', 300),
                    ]),
                    'pageTitle' => Field::text('Judul tab browser', 60, self::SMALL),
                    'label' => Field::text('Label bagian', 40, self::SMALL),
                    'codeLabel' => Field::text('Isian kode', 40, self::SMALL),
                    'check' => Field::text('Tombol cek', 30, self::SMALL),
                    'current' => Field::text('Tanda tahap berjalan', 40, self::SMALL),
                    'note' => Field::text('Judul catatan terbaru', 40, self::SMALL),
                    'notFound' => Field::text('Kode tidak ditemukan', 80, ['needs' => ['{kode}'], 'hint' => '{kode} diganti kode yang diketik.', ...self::SMALL]),
                    'ask' => Field::text('Tombol tanya WhatsApp', 40, self::SMALL),
                    'message' => Field::text('Pesan WhatsApp sebelum kode', 200, self::SMALL),
                    'errors' => Field::group('Galat formulir ulasan', [
                        'quote' => Field::text('Ulasan', 160),
                        'name' => Field::text('Nama', 160),
                        'role' => Field::text('Peran', 160),
                        'consent' => Field::text('Persetujuan', 160),
                    ], self::SMALL),
                ],
            ],
            'casePage' => [
                'title' => 'Halaman studi kasus',
                'description' => 'Tombol dan label yang sama di semua studi kasus.',
                'group' => 'Situs',
                'fields' => [
                    'back' => Field::text('Link kembali', 40),
                    'visit' => Field::text('Tombol buka project', 40),
                    'ask' => Field::text('Tombol konsultasi', 40),
                    'tools' => Field::text('Judul teknologi', 40),
                    'results' => Field::text('Judul hasil', 40),
                    'gallery' => Field::text('Judul gambar tambahan', 40),
                    'next' => Field::text('Label project berikutnya', 40),
                ],
            ],
        ];
    }

    /**
     * @return SectionDef
     */
    private static function project(): array
    {
        return [
            'title' => 'Project',
            'description' => 'Kartu di beranda dan halaman studi kasusnya.',
            'group' => 'Portofolio',
            'fields' => [
                'title' => Field::plain('Nama project', 60),
                'category' => Field::text('Kategori', 60, ['hint' => 'Misalnya Website · Laravel + React.']),
                'summary' => Field::area('Ringkasan', 300, ['hint' => 'Juga menjadi deskripsi halaman studi kasus di Google.']),
                'highlights' => Field::lines('Poin utama', 6, ['optional' => true]),
                'image' => Field::image('Gambar sampul'),
                'imageEn' => Field::image('Gambar sampul versi Inggris', ['optional' => true, 'hint' => 'Kosongkan jika sampulnya tidak berisi tulisan Indonesia.']),
                'alt' => Field::text('Deskripsi gambar untuk pembaca layar', 160),
                'url' => Field::url('Link project', ['optional' => true]),
                'comingSoon' => Field::plain('Alamat yang segera hadir', 80, ['optional' => true, 'hint' => 'Tampil sebagai teks dengan tanda segera hadir, tanpa link.']),
                'sections' => Field::rows('Isi studi kasus', 'Bagian', 0, 12, [
                    'heading' => Field::text('Judul', 100),
                    'text' => Field::area('Isi', 2000),
                ], ['hint' => 'Halaman studi kasus baru ada jika terisi minimal satu bagian.']),
                'tools' => Field::lines('Dibangun dengan', 12, ['localized' => false, 'optional' => true, 'max' => 40]),
                'results' => Field::rows('Hasil', 'Hasil', 0, 4, [
                    'value' => Field::text('Angka', 20),
                    'label' => Field::text('Keterangan', 100),
                ], ['hint' => 'Isi hanya dengan angka yang benar-benar terukur. Kosong berarti tidak tampil.']),
                'gallery' => Field::rows('Gambar tambahan', 'Gambar', 0, 6, [
                    'image' => Field::image('Gambar'),
                    'alt' => Field::text('Deskripsi untuk pembaca layar', 160),
                    'caption' => Field::text('Keterangan di bawah gambar', 160, ['optional' => true]),
                ]),
            ],
        ];
    }
}
