import { Head } from '@inertiajs/react';
import { About } from '@/components/landing/about';
import { CallToAction } from '@/components/landing/call-to-action';
import { Faq } from '@/components/landing/faq';
import { Hero } from '@/components/landing/hero';
import { Portfolio } from '@/components/landing/portfolio';
import { Pricing } from '@/components/landing/pricing';
import { Process } from '@/components/landing/process';
import { Services } from '@/components/landing/services';
import { StatusCheck } from '@/components/landing/status-check';
import { useLocale } from '@/lib/locale';
import type { ClientReview, Option, PackageCategory } from '@/types';

type Props = {
    categories: PackageCategory[];
    showPrices: boolean;
    services: Option[];
    reviews: ClientReview[];
};

const copy = {
    id: {
        title: 'Jasa Pembuatan Website & Aplikasi',
        description:
            'Miravatech, tim developer profesional: jasa pembuatan website (Laravel & React), aplikasi mobile (Flutter), deploy dan maintenance server, pemulihan website kena hack, dan integrasi sistem untuk UMKM, startup, instansi, dan personal.',
    },
    en: {
        title: 'Website & App Development',
        description:
            'Miravatech, a professional developer team in Indonesia: websites (Laravel & React), mobile apps (Flutter), server deployment and maintenance, hacked website recovery and system integration.',
    },
};

export default function Home({
    categories,
    showPrices,
    services,
    reviews,
}: Props) {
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

            <Hero />
            <Services />
            <Process />
            <Pricing categories={categories} showPrices={showPrices} />
            <StatusCheck />
            <Portfolio reviews={reviews} />
            <About />
            <Faq />
            <CallToAction services={services} />
        </>
    );
}
