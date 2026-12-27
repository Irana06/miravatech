import { Reveal, Rule } from '@/components/landing/motion';
import { Container, SectionHeading } from '@/components/landing/primitives';
import { useContent, useSections } from '@/lib/content';

export function Process() {
    const t = useContent('process');
    const { numberOf } = useSections();

    return (
        <section
            id="proses"
            className="night-band text-night-text scroll-mt-16 py-20 sm:scroll-mt-20 sm:py-28 lg:py-40"
        >
            <Container className="flex flex-col gap-14 sm:gap-20">
                <SectionHeading
                    index={numberOf('process')}
                    label={t.label}
                    ja="工程"
                    title={t.title}
                    tone="dark"
                />

                <ol className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
                    {t.steps.map((step, index) => (
                        <li key={step.title} className="flex flex-col gap-7">
                            <div className="relative">
                                <Rule
                                    delay={index * 120}
                                    className="bg-night-line"
                                />
                                {/* Without scroll motion only the first step is lit. */}
                                <span
                                    data-progress=""
                                    aria-hidden="true"
                                    className="bg-ai-light absolute inset-0 origin-left"
                                    style={{
                                        transform: `scaleX(${index === 0 ? 1 : 0})`,
                                    }}
                                />
                            </div>
                            <Reveal
                                delay={index * 120}
                                className="flex gap-6 sm:gap-7"
                            >
                                <span
                                    lang="ja"
                                    className="tategaki text-[30px] leading-none tracking-[0.2em] text-white sm:text-[36px]"
                                >
                                    {step.kanji}
                                </span>
                                <div className="flex flex-col gap-3">
                                    <p className="text-night-muted font-mono text-[11px] tracking-[0.14em]">
                                        {String(index + 1).padStart(2, '0')} ·{' '}
                                        {step.romaji}
                                    </p>
                                    <h3 className="text-[20px] font-normal tracking-[-0.01em] sm:text-[22px]">
                                        {step.title}
                                    </h3>
                                    <p className="text-night-muted text-[14px] leading-[1.75] sm:text-[15px]">
                                        {step.description}
                                    </p>
                                </div>
                            </Reveal>
                        </li>
                    ))}
                </ol>
            </Container>
        </section>
    );
}
