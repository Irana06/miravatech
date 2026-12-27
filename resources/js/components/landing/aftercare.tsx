import { Reveal } from '@/components/landing/motion';
import { useContent } from '@/lib/content';

/**
 * What happens after a project is done: ongoing care (守, protect) or a full
 * handover (渡, hand over).
 */
export function Aftercare() {
    const t = useContent('aftercare');

    return (
        <div className="bg-paper-deep grid gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:px-14 lg:py-16">
            <Reveal className="flex flex-col gap-3 lg:col-span-4">
                <h3 className="text-[24px] leading-[1.2] font-light tracking-[-0.025em] sm:text-[30px]">
                    {t.title}
                </h3>
                <p className="text-ink-muted text-[15px] leading-[1.75]">
                    {t.intro}
                </p>
            </Reveal>

            <ul className="grid gap-8 sm:grid-cols-2 sm:gap-10 lg:col-span-8">
                {t.options.map(
                    ({ kanji, title, badge, description }, index) => (
                        <li key={title}>
                            <Reveal
                                delay={index * 100}
                                className="border-ink flex flex-col gap-4 border-t pt-6"
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        {badge && (
                                            <span className="text-ai font-mono text-[11px] tracking-[0.12em] uppercase">
                                                {badge}
                                            </span>
                                        )}
                                        <h4 className="text-[19px] font-normal tracking-[-0.01em]">
                                            {title}
                                        </h4>
                                    </div>
                                    <span
                                        lang="ja"
                                        aria-hidden="true"
                                        className="font-mincho text-line-strong text-[36px] leading-none"
                                    >
                                        {kanji}
                                    </span>
                                </div>
                                <p className="text-ink-muted text-[15px] leading-[1.75]">
                                    {description}
                                </p>
                            </Reveal>
                        </li>
                    ),
                )}
            </ul>
        </div>
    );
}
