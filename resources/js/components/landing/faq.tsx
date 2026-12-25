import { Plus } from 'lucide-react';
import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useId, useState } from 'react';
import { Container, SectionHeading } from '@/components/landing/primitives';
import { faq } from '@/data/faq';
import type { FaqItem } from '@/data/faq';
import { useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';

// Answers that still hold a [PLACEHOLDER] stay hidden until the real policy is filled in.
const isAnswered = (item: FaqItem) => !/\[[^\]]+\]/.test(item.answer);

const copy = {
    id: {
        title: 'Yang sering ditanyakan.',
        intro: 'Pertanyaan lain? Tanyakan langsung lewat WhatsApp.',
    },
    en: {
        title: 'Common questions.',
        intro: 'Something else? Ask us on WhatsApp.',
    },
};

export function Faq() {
    const locale = useLocale();
    const t = copy[locale];
    const answered = faq[locale].filter(isAnswered);

    if (answered.length === 0) {
        return null;
    }

    return (
        <section
            id="faq"
            className="scroll-mt-16 pt-0 pb-20 sm:scroll-mt-20 sm:pb-28 lg:pb-40"
        >
            <Container className="grid gap-12 lg:grid-cols-12 lg:gap-10">
                <SectionHeading
                    index={7}
                    label="FAQ"
                    ja="質問"
                    title={t.title}
                    description={t.intro}
                    className="self-start lg:sticky lg:top-28 lg:col-span-5"
                />

                <div className="border-ink border-t lg:col-span-7">
                    {answered.map((item, index) => (
                        <Entry
                            key={item.question}
                            item={item}
                            defaultOpen={index === 0}
                        />
                    ))}
                </div>
            </Container>
        </section>
    );
}

function Entry({ item, defaultOpen }: { item: FaqItem; defaultOpen: boolean }) {
    const id = useId();
    const [open, setOpen] = useState(defaultOpen);
    const still = useReducedMotion();

    return (
        <div className="border-line border-b">
            <h3 className="text-[17px] leading-[1.4] font-normal tracking-[-0.01em] sm:text-[21px]">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={id}
                    onClick={() => setOpen(!open)}
                    className="hover:text-ai flex min-h-16 w-full cursor-pointer items-center justify-between gap-6 py-6 text-left transition-colors duration-300 sm:py-8"
                >
                    {item.question}
                    <Plus
                        className={cn(
                            'ease-out-expo size-5 shrink-0 transition-transform duration-500',
                            open && 'rotate-45',
                        )}
                        strokeWidth={1.5}
                    />
                </button>
            </h3>
            <m.div
                id={id}
                inert={!open}
                initial={false}
                animate={{
                    height: open ? 'auto' : 0,
                    marginTop: open ? -8 : 0,
                    opacity: open ? 1 : 0,
                }}
                transition={{
                    duration: still ? 0 : 0.5,
                    ease: [0.16, 1, 0.3, 1],
                }}
                className="overflow-hidden"
            >
                <p className="text-ink-muted max-w-[640px] pb-7 text-[15px] leading-[1.8] sm:pb-9 sm:text-base">
                    {item.answer}
                </p>
            </m.div>
        </div>
    );
}
