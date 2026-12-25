import { Reveal, Rule } from '@/components/landing/motion';
import { Container, SectionHeading } from '@/components/landing/primitives';
import { useLocale } from '@/lib/locale';

// One kanji per service: 網 net, 携 carry (mobile), 運 run, 復 restore, 繋 connect.
const kanji = ['網', '携', '運', '復', '繋'];

const copy = {
    id: {
        label: 'Layanan',
        title: 'Satu tempat untuk web, aplikasi, dan servernya.',
        intro: 'Tidak perlu mencari developer dan admin server terpisah. Dari desain sampai online, dikerjakan dan dijaga oleh tim yang sama.',
        services: [
            {
                title: 'Pembuatan Website',
                description:
                    'Company profile, toko online, hingga sistem dan dashboard custom. Dibangun dengan Laravel & React supaya cepat, aman, dan mudah dikembangkan.',
                tags: ['Laravel', 'React'],
            },
            {
                title: 'Aplikasi Mobile',
                description:
                    'Aplikasi Android & iOS dari satu kode dengan Flutter. Cocok untuk aplikasi kasir, booking, member, atau pendamping website bisnis Anda.',
                tags: ['Flutter', 'Android & iOS'],
            },
            {
                title: 'Deploy & Maintenance',
                description:
                    'Setup server, domain, SSL, dan deploy otomatis (CI/CD). Setelah online, website dan aplikasi Anda tetap dipantau, di-backup, dan diperbarui.',
                tags: ['VPS & Docker', 'CI/CD'],
            },
            {
                title: 'Pemulihan Website Kena Hack',
                description:
                    'Malware, backdoor, atau redirect aneh? Website dibersihkan, celahnya ditutup, lalu dipulihkan supaya kembali aman dan bisa diakses pengunjung.',
                tags: ['Hapus malware', 'Tutup celah'],
            },
            {
                title: 'Integrasi Sistem',
                description:
                    'Hubungkan website dengan payment gateway, API pihak ketiga, atau sistem yang sudah Anda pakai, supaya pembayaran dan data berjalan otomatis.',
                tags: ['Payment gateway', 'REST API'],
            },
        ],
    },
    en: {
        label: 'Services',
        title: 'One place for your website, app and server.',
        intro: 'No need to find a developer and a server admin separately. The same team builds and looks after your project, from design to launch.',
        services: [
            {
                title: 'Website Development',
                description:
                    'Company profiles, online stores, custom systems and dashboards. Built with Laravel & React to be fast, secure and easy to extend.',
                tags: ['Laravel', 'React'],
            },
            {
                title: 'Mobile Apps',
                description:
                    'Android & iOS apps from one codebase with Flutter. A good fit for point of sale, booking, membership, or a companion to your website.',
                tags: ['Flutter', 'Android & iOS'],
            },
            {
                title: 'Deployment & Maintenance',
                description:
                    'Server, domain, SSL and automatic deployment (CI/CD) setup. After launch, we keep your website and app monitored, backed up and updated.',
                tags: ['VPS & Docker', 'CI/CD'],
            },
            {
                title: 'Hacked Website Recovery',
                description:
                    'Malware, a backdoor or strange redirects? We clean the website, close the hole and restore it, so visitors can use it safely again.',
                tags: ['Malware removal', 'Security fixes'],
            },
            {
                title: 'System Integration',
                description:
                    'Connect your website to a payment gateway, third-party APIs or the systems you already use, so payments and data run automatically.',
                tags: ['Payment gateway', 'REST API'],
            },
        ],
    },
};

export function Services() {
    const t = copy[useLocale()];

    return (
        <section
            id="layanan"
            className="scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="flex flex-col gap-12 sm:gap-20">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
                    <SectionHeading
                        index={1}
                        label={t.label}
                        ja="サービス"
                        title={t.title}
                        className="lg:col-span-8"
                    />
                    <Reveal
                        delay={150}
                        className="text-ink-muted max-w-[380px] text-[15px] leading-[1.75] lg:col-span-4 lg:justify-self-end"
                    >
                        {t.intro}
                    </Reveal>
                </div>

                <div className="lg:-mx-6">
                    <Rule className="bg-ink" />
                    <ol>
                        {t.services.map(
                            ({ title, description, tags }, index) => (
                                <li
                                    key={title}
                                    className="group border-line relative border-b"
                                >
                                    {/* Sumi wash that sweeps in from the left on hover. */}
                                    <div
                                        aria-hidden="true"
                                        className="bg-ink ease-out-expo absolute inset-0 origin-left scale-x-0 transition-transform duration-700 [@media(hover:hover)]:group-hover:scale-x-100"
                                    />
                                    <Reveal
                                        delay={index * 60}
                                        className="relative"
                                    >
                                        <div className="ease-out-expo [@media(hover:hover)]:group-hover:text-paper grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 gap-y-3 py-7 transition-colors duration-500 sm:grid-cols-[4rem_minmax(0,1fr)] sm:py-9 lg:grid-cols-12 lg:gap-x-10 lg:px-6 lg:py-11">
                                            <span className="text-ink-subtle [@media(hover:hover)]:group-hover:text-night-muted font-mono text-[12px] lg:col-span-1 lg:pt-3">
                                                {String(index + 1).padStart(
                                                    2,
                                                    '0',
                                                )}
                                            </span>
                                            <h3 className="text-[24px] leading-[1.15] font-light tracking-[-0.025em] sm:text-[30px] lg:col-span-4 lg:text-[34px]">
                                                {title}
                                            </h3>
                                            <div className="col-start-2 flex flex-col gap-3 lg:col-span-5 lg:col-start-auto lg:pt-1.5">
                                                <p className="text-ink-muted [@media(hover:hover)]:group-hover:text-night-muted text-[15px] leading-[1.7] transition-colors duration-500">
                                                    {description}
                                                </p>
                                                <p className="text-ink-subtle [@media(hover:hover)]:group-hover:text-night-muted font-mono text-[11px] tracking-[0.1em] uppercase">
                                                    {tags.join(' / ')}
                                                </p>
                                            </div>
                                            <span
                                                lang="ja"
                                                aria-hidden="true"
                                                className="font-mincho text-line-strong ease-out-expo [@media(hover:hover)]:group-hover:text-paper hidden text-right text-[56px] leading-none transition-[color,transform] duration-700 lg:col-span-2 lg:block [@media(hover:hover)]:group-hover:-translate-y-1"
                                            >
                                                {kanji[index]}
                                            </span>
                                        </div>
                                    </Reveal>
                                </li>
                            ),
                        )}
                    </ol>
                </div>
            </Container>
        </section>
    );
}
