import { usePage } from '@inertiajs/react';
import { MiravaLogo } from '@/components/landing/brand';
import { Container } from '@/components/landing/primitives';
import { portfolio } from '@/data/portfolio';
import { localRoutes, sectionHref, useLocale } from '@/lib/locale';

const copy = {
    id: {
        about: 'Jasa pembuatan website, aplikasi mobile, dan deploy server. Untuk UMKM, industri, dan klien internasional.',
        services: 'LAYANAN',
        serviceNames: [
            'Pembuatan Website',
            'Aplikasi Mobile',
            'Deploy & Maintenance',
            'Pemulihan Website Kena Hack',
            'Integrasi Sistem',
        ],
        portfolio: 'Portofolio',
        status: 'Cek Status Project',
        team: 'Tentang',
        contact: 'Kontak',
        privacy: 'Kebijakan Privasi',
    },
    en: {
        about: 'Website and mobile app development, and server deployment. For small businesses, industry and international clients.',
        services: 'SERVICES',
        serviceNames: [
            'Website Development',
            'Mobile Apps',
            'Deployment & Maintenance',
            'Hacked Website Recovery',
            'System Integration',
        ],
        portfolio: 'Portfolio',
        status: 'Project Status',
        team: 'About',
        contact: 'Contact',
        privacy: 'Privacy Policy',
    },
};

export function SiteFooter() {
    const { contact } = usePage().props;
    const locale = useLocale();
    const t = copy[locale];

    const instagram = contact.instagram?.replace(/^@/, '');

    return (
        <footer className="night-band text-night-text">
            <Container className="border-night-line flex flex-col gap-10 border-t pt-12 pb-10 sm:gap-16 sm:pt-16 sm:pb-14">
                <div className="grid gap-8 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))] md:gap-12">
                    <div className="flex flex-col items-start gap-5">
                        <MiravaLogo
                            tone="white"
                            className="w-36 shrink-0 sm:w-44"
                        />
                        <p className="text-night-muted max-w-[280px] text-sm leading-[1.7] sm:text-[15px]">
                            {t.about}
                        </p>
                    </div>

                    <FooterColumn title={t.services}>
                        {t.serviceNames.map((name) => (
                            <a key={name} href={sectionHref(locale, 'layanan')}>
                                {name}
                            </a>
                        ))}
                    </FooterColumn>

                    <FooterColumn title="MIRAVATECH">
                        {portfolio.length > 0 && (
                            <a href={sectionHref(locale, 'portofolio')}>
                                {t.portfolio}
                            </a>
                        )}
                        <a href={sectionHref(locale, 'status')}>{t.status}</a>
                        <a href={sectionHref(locale, 'tentang')}>{t.team}</a>
                        <a href={sectionHref(locale, 'faq')}>FAQ</a>
                        <a href={sectionHref(locale, 'kontak')}>{t.contact}</a>
                    </FooterColumn>

                    <FooterColumn title={t.contact}>
                        {contact.whatsapp && (
                            <span>WhatsApp {contact.whatsapp}</span>
                        )}
                        {contact.email && (
                            <a href={`mailto:${contact.email}`}>
                                {contact.email}
                            </a>
                        )}
                        {instagram && (
                            <a
                                href={`https://instagram.com/${instagram}`}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Instagram @{instagram}
                            </a>
                        )}
                    </FooterColumn>
                </div>

                <div className="border-night-line text-night-muted flex items-center justify-between gap-4 border-t pt-5 text-[13px] sm:pt-7 sm:text-sm">
                    <p>
                        © {new Date().getFullYear()} Miravatech
                        <a
                            href={localRoutes[locale].privacy.url()}
                            className="ml-5 transition-colors hover:text-white"
                        >
                            {t.privacy}
                        </a>
                    </p>
                    <p lang="ja" className="font-mincho tracking-[0.3em]">
                        未来をつくる。
                    </p>
                </div>
            </Container>
        </footer>
    );
}

function FooterColumn({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="text-night-text/90 flex flex-col gap-3 text-sm sm:gap-3.5 [&_a]:transition-colors [&_a:hover]:text-white">
            <p className="text-night-muted font-mono text-[11px] tracking-[0.14em] uppercase">
                {title}
            </p>
            {children}
        </div>
    );
}
