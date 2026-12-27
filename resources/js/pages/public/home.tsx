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
import { useContent, useSections } from '@/lib/content';
import type {
    ClientReview,
    Option,
    PackageCategory,
    PortfolioCard,
} from '@/types';

type Props = {
    categories: PackageCategory[];
    showPrices: boolean;
    services: Option[];
    reviews: ClientReview[];
    projects: PortfolioCard[];
};

export default function Home({
    categories,
    showPrices,
    services,
    reviews,
    projects,
}: Props) {
    const t = useContent('seo');
    const { isVisible } = useSections();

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
            {isVisible('services') && <Services />}
            {isVisible('process') && <Process />}
            {isVisible('pricing') && (
                <Pricing categories={categories} showPrices={showPrices} />
            )}
            {isVisible('status') && <StatusCheck />}
            {isVisible('portfolio') && (
                <Portfolio projects={projects} reviews={reviews} />
            )}
            {isVisible('about') && <About />}
            {isVisible('faq') && <Faq />}
            <CallToAction services={services} />
        </>
    );
}
