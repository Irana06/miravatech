import { ArrowRight } from 'lucide-react';
import { ContactForm } from '@/components/landing/contact-form';
import { Reveal } from '@/components/landing/motion';
import {
    buttonBase,
    Container,
    WhatsappLink,
} from '@/components/landing/primitives';
import { useContent } from '@/lib/content';
import { cn } from '@/lib/utils';
import { fillTemplate } from '@/lib/whatsapp';
import type { Option } from '@/types';

export function CallToAction({ services }: { services: Option[] }) {
    const t = useContent('contact');
    const { hours } = useContent('company');
    const messages = useContent('whatsapp');
    // A plain number means "replies within N hours".
    const replyTime =
        hours && /^\d+$/.test(hours) ? t.replyWithin : t.replyHours;

    return (
        <section
            id="kontak"
            className="night-band text-night-text relative scroll-mt-16 overflow-hidden sm:scroll-mt-20"
        >
            <span
                lang="ja"
                aria-hidden="true"
                className="tategaki pointer-events-none absolute top-1/2 right-[4%] hidden -translate-y-1/2 text-[200px] leading-none tracking-[0.05em] text-white/[0.05] lg:block"
            >
                <span data-drift="10" className="block">
                    未来
                </span>
            </span>

            <Container className="relative flex flex-col gap-12 py-24 sm:py-32 lg:py-44">
                <Reveal className="flex flex-col gap-8">
                    <p className="text-night-muted font-mono text-[11px] tracking-[0.14em] uppercase">
                        {t.label}
                    </p>
                    <h2
                        data-split=""
                        className="font-display max-w-[900px] text-[40px] leading-[1.05] font-light tracking-[-0.04em] text-balance sm:text-[64px] lg:text-[84px]"
                    >
                        {t.title}
                    </h2>
                </Reveal>

                <div className="grid gap-14 lg:grid-cols-12 lg:gap-10">
                    <Reveal delay={150} className="lg:col-span-7">
                        <ContactForm services={services} />
                    </Reveal>

                    <Reveal
                        delay={250}
                        className="border-night-line flex flex-col items-start gap-5 border-t pt-8 lg:col-span-4 lg:col-start-9 lg:self-start"
                    >
                        <p className="text-[20px] leading-[1.3] font-light tracking-[-0.02em]">
                            {t.chat}
                        </p>
                        <WhatsappLink
                            message={messages.consult}
                            className={cn(
                                buttonBase,
                                'border-night-muted text-night-text hover:bg-paper hover:text-ink focus-visible:outline-paper h-12 border',
                            )}
                        >
                            {t.whatsapp}
                            <ArrowRight className="size-4" />
                        </WhatsappLink>
                        {hours && (
                            <p className="text-night-muted text-[14px]">
                                {fillTemplate(replyTime, { jam: hours })}
                            </p>
                        )}
                    </Reveal>
                </div>
            </Container>
        </section>
    );
}
