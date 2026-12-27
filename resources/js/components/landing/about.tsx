import { ArrowUpRight } from 'lucide-react';
import { Reveal, Rule } from '@/components/landing/motion';
import { Container, SectionHeading } from '@/components/landing/primitives';
import { paragraphs, useContent, useSections } from '@/lib/content';

export function About() {
    const t = useContent('about');
    const { numberOf } = useSections();

    return (
        <section
            id="tentang"
            className="scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
                <div className="flex flex-col gap-8 lg:col-span-6">
                    <SectionHeading
                        index={numberOf('about')}
                        label={t.label}
                        ja="紹介"
                        title={t.title}
                    />
                    <Reveal
                        delay={100}
                        className="text-ink-soft flex max-w-[560px] flex-col gap-5 text-[16px] leading-[1.8] sm:pl-[calc(1.5rem+2rem)] sm:text-[17px] lg:pl-[calc(1.5rem+3rem)]"
                    >
                        {[...paragraphs(t.who), ...paragraphs(t.name)].map(
                            (text) => (
                                <p key={text}>{text}</p>
                            ),
                        )}
                        <ul className="border-line mt-3 grid gap-x-10 gap-y-5 border-t pt-6 sm:grid-cols-2">
                            {t.team.map((person) => (
                                <li
                                    key={person.name}
                                    className="flex flex-col gap-1"
                                >
                                    <span className="text-ink-subtle font-mono text-[11px] tracking-[0.1em] uppercase">
                                        {person.role}
                                    </span>
                                    {person.url ? (
                                        <a
                                            href={person.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="link-sweep text-ink inline-flex items-center gap-1.5 self-start text-[22px] leading-[1.3] font-light tracking-[-0.02em]"
                                        >
                                            {person.name}
                                            <ArrowUpRight
                                                aria-hidden="true"
                                                className="size-4"
                                                strokeWidth={1.5}
                                            />
                                        </a>
                                    ) : (
                                        <span className="text-ink text-[22px] leading-[1.3] font-light tracking-[-0.02em]">
                                            {person.name}
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                        <dl className="border-line flex flex-wrap gap-x-10 gap-y-4 border-t pt-6">
                            {t.expertise.map((item) => (
                                <div
                                    key={item.area}
                                    className="flex flex-col gap-1"
                                >
                                    <dt className="text-ink-subtle font-mono text-[11px] tracking-[0.1em] uppercase">
                                        {item.area}
                                    </dt>
                                    <dd className="text-[15px]">
                                        {item.tools}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </Reveal>
                </div>

                {/* The name, root by root. */}
                <ul className="border-ink flex flex-col self-end border-t lg:col-span-5 lg:col-start-8">
                    {t.roots.map((item, index) => (
                        <li key={item.root}>
                            <Reveal
                                delay={index * 120}
                                className="flex items-end justify-between gap-6 py-7 sm:py-9"
                            >
                                <div className="flex flex-col gap-2">
                                    <p className="text-[44px] leading-none font-light tracking-[-0.04em] sm:text-[60px]">
                                        {item.root}
                                    </p>
                                    <p className="text-ink-subtle text-[14px]">
                                        {item.meaning}
                                    </p>
                                </div>
                                <p
                                    lang="ja"
                                    className="font-mincho text-ink-soft text-[28px] leading-none tracking-[0.15em] sm:text-[36px]"
                                >
                                    {item.ja}
                                </p>
                            </Reveal>
                            <Rule delay={index * 120} />
                        </li>
                    ))}
                </ul>
            </Container>
        </section>
    );
}
