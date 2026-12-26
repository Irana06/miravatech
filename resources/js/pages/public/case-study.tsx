import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { Fragment } from 'react';
import {
    buttonOutline,
    buttonPrimary,
    Container,
    WhatsappLink,
} from '@/components/landing/primitives';
import { caseStudies } from '@/data/case-studies';
import { portfolio } from '@/data/portfolio';
import { localRoutes, sectionHref, useLocale } from '@/lib/locale';
import { CONSULT_MESSAGE } from '@/lib/whatsapp';

const copy = {
    id: {
        back: 'Portofolio',
        visit: 'Buka project',
        tools: 'Dibangun dengan',
        next: 'Berikutnya',
        ask: 'Konsultasi',
        alt: 'Tampilan',
    },
    en: {
        back: 'Portfolio',
        visit: 'Open the project',
        tools: 'Built with',
        next: 'Next',
        ask: 'Consult us',
        alt: 'Cover of',
    },
};

const withStory = portfolio.filter((item) => item.slug);

export default function CaseStudyPage({ slug }: { slug: string }) {
    const locale = useLocale();
    const t = copy[locale];
    const index = withStory.findIndex((item) => item.slug === slug);
    const item = withStory[index];
    const study = caseStudies[slug];

    // The server only routes known slugs, so this guards a mismatch between the two lists.
    if (!item || !study) {
        return null;
    }

    const { category, summary } = item[locale];
    const next = withStory[(index + 1) % withStory.length];

    return (
        <>
            <Head title={item.title}>
                <meta
                    head-key="description"
                    name="description"
                    content={summary}
                />
            </Head>

            <article className="py-12 sm:py-20">
                <Container className="flex flex-col gap-12 sm:gap-20">
                    <header className="flex flex-col gap-6 sm:gap-8">
                        <a
                            href={sectionHref(locale, 'portofolio')}
                            className="text-ink-muted hover:text-ink inline-flex min-h-11 items-center gap-2 self-start text-[14px] transition-colors"
                        >
                            <ArrowLeft
                                aria-hidden="true"
                                className="size-4"
                                strokeWidth={1.5}
                            />
                            {t.back}
                        </a>
                        <h1 className="font-display text-[38px] leading-[1.05] font-light tracking-[-0.04em] break-words sm:text-[64px] lg:text-[80px]">
                            {/* An address may only wrap after a dot. */}
                            {item.title.split('.').map((part, i) => (
                                <Fragment key={part}>
                                    {i > 0 && (
                                        <>
                                            .<wbr />
                                        </>
                                    )}
                                    {part}
                                </Fragment>
                            ))}
                        </h1>
                        <div className="grid gap-6 lg:grid-cols-[1fr_2fr]">
                            <p className="text-ink-subtle text-[15px]">
                                {category}
                            </p>
                            <p className="max-w-[720px] text-[20px] leading-[1.5] font-light tracking-[-0.01em] text-pretty sm:text-[24px]">
                                {summary}
                            </p>
                        </div>
                    </header>

                    <img
                        src={item.image}
                        alt={`${t.alt} ${item.title}`}
                        fetchPriority="high"
                        className="bg-paper-deep aspect-[4/3] w-full max-w-[960px] object-cover lg:self-end"
                    />

                    <div className="flex flex-col">
                        {study[locale].sections.map(({ heading, text }) => (
                            <section
                                key={heading}
                                className="border-line grid gap-4 border-t py-8 sm:py-10 lg:grid-cols-[1fr_2fr]"
                            >
                                <h2 className="max-w-[320px] text-[22px] leading-[1.25] font-light tracking-[-0.02em] sm:text-[26px]">
                                    {heading}
                                </h2>
                                <p className="text-ink-soft max-w-[640px] text-[16px] leading-[1.8]">
                                    {text}
                                </p>
                            </section>
                        ))}
                        <section className="border-line grid gap-4 border-t py-8 sm:py-10 lg:grid-cols-[1fr_2fr]">
                            <h2 className="text-[22px] leading-[1.25] font-light tracking-[-0.02em] sm:text-[26px]">
                                {t.tools}
                            </h2>
                            <ul className="text-ink-soft flex flex-wrap gap-x-6 gap-y-2 text-[16px] leading-[1.8]">
                                {study.tools.map((tool) => (
                                    <li key={tool}>{tool}</li>
                                ))}
                            </ul>
                        </section>
                    </div>

                    <div className="flex flex-col gap-10">
                        <div className="flex flex-wrap gap-3">
                            {item.url && (
                                <a
                                    href={item.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={buttonPrimary}
                                >
                                    {t.visit}
                                    <ArrowUpRight
                                        aria-hidden="true"
                                        className="size-4"
                                        strokeWidth={1.5}
                                    />
                                </a>
                            )}
                            <WhatsappLink
                                message={CONSULT_MESSAGE[locale]}
                                className={buttonOutline}
                            >
                                {t.ask}
                            </WhatsappLink>
                        </div>
                        {next?.slug && (
                            <Link
                                href={localRoutes[locale].caseStudy(next.slug)}
                                className="border-ink group flex items-center justify-between gap-6 border-t pt-8"
                            >
                                <span className="flex min-w-0 flex-col gap-1">
                                    <span className="text-ink-subtle text-[14px]">
                                        {t.next}
                                    </span>
                                    <span className="text-[26px] leading-[1.2] font-light tracking-[-0.03em] break-words sm:text-[40px]">
                                        {next.title}
                                    </span>
                                </span>
                                <ArrowRight
                                    aria-hidden="true"
                                    className="ease-out-expo size-6 shrink-0 transition-transform duration-500 group-hover:translate-x-1"
                                    strokeWidth={1.5}
                                />
                            </Link>
                        )}
                    </div>
                </Container>
            </article>
        </>
    );
}
