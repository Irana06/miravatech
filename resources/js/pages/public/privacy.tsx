import { Head } from '@inertiajs/react';
import { Container } from '@/components/landing/primitives';
import { paragraphs, useContent } from '@/lib/content';

export default function Privacy() {
    const contact = useContent('company');
    const t = useContent('privacy');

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
                            {paragraphs(text).map((part, index) => (
                                <p
                                    key={part}
                                    className={index > 0 ? 'pt-4' : undefined}
                                >
                                    {part}
                                </p>
                            ))}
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
