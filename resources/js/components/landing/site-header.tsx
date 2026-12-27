import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Menu } from 'lucide-react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState } from 'react';
import { MiravaLogo } from '@/components/landing/brand';
import { LanguageSwitch } from '@/components/landing/language-switch';
import {
    buttonDark,
    buttonPrimary,
    Container,
    WhatsappLink,
} from '@/components/landing/primitives';
import {
    Sheet,
    SheetContent,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useContent, useSections } from '@/lib/content';
import { localRoutes, sectionHref, useLocale } from '@/lib/locale';
import { cn } from '@/lib/utils';

/** The anchor of each menu link and the section it needs. */
const navItems = [
    { id: 'layanan', section: 'services' },
    { id: 'proses', section: 'process' },
    { id: 'paket', section: 'pricing' },
    { id: 'portofolio', section: 'portfolio' },
    { id: 'status', section: 'status' },
    { id: 'faq', section: 'faq' },
] as const;

export function BrandMark({ className }: { className?: string }) {
    const locale = useLocale();

    return (
        <Link
            href={localRoutes[locale].home()}
            viewTransition
            className={cn('flex items-center', className)}
            aria-label={useContent('navigation').home}
        >
            <MiravaLogo className="w-[136px] sm:w-[156px]" />
        </Link>
    );
}

/**
 * The main links, with a line that slides to the section being read.
 */
function DesktopNav() {
    const { component } = usePage();
    const locale = useLocale();
    const t = useContent('navigation');
    const { isVisible } = useSections();
    const links = navItems.filter(({ section }) => isVisible(section));
    const ref = useRef<HTMLElement>(null);
    const [active, setActive] = useState<{
        id: string;
        x: number;
        width: number;
    } | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const { target, isIntersecting } of entries) {
                    const { id } = target;
                    const link = ref.current?.querySelector<HTMLElement>(
                        `[href$="#${id}"]`,
                    );

                    if (isIntersecting && link) {
                        setActive({
                            id,
                            x: link.offsetLeft,
                            width: link.offsetWidth,
                        });
                    } else {
                        setActive((now) => (now?.id === id ? null : now));
                    }
                }
            },
            // Only a thin band in the middle of the screen counts as "reading".
            { rootMargin: '-45% 0px -54% 0px' },
        );

        for (const { id } of navItems) {
            const section = document.getElementById(id);

            if (section) {
                observer.observe(section);
            }
        }

        return () => {
            observer.disconnect();
            setActive(null);
        };
    }, [component]);

    return (
        <nav
            ref={ref}
            aria-label={t.nav}
            className="relative hidden items-center gap-6 text-[14px] whitespace-nowrap lg:flex xl:gap-9"
        >
            {links.map((item) => (
                <a
                    key={item.id}
                    href={sectionHref(locale, item.id)}
                    aria-current={
                        active?.id === item.id ? 'location' : undefined
                    }
                    className="text-ink-muted hover:text-ink aria-[current]:text-ink link-sweep py-1 transition-colors"
                >
                    {t.menu[item.id]}
                </a>
            ))}
            {active && (
                <m.span
                    aria-hidden="true"
                    className="bg-ai absolute bottom-0 left-0 h-px w-px origin-left"
                    initial={{ x: active.x, scaleX: 0 }}
                    animate={{ x: active.x, scaleX: active.width }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
            )}
        </nav>
    );
}

export function SiteHeader() {
    const [open, setOpen] = useState(false);
    const locale = useLocale();
    const t = useContent('navigation');
    const { isVisible } = useSections();
    const links = navItems.filter(({ section }) => isVisible(section));

    return (
        <header className="border-line bg-paper/85 sticky top-0 z-40 border-b backdrop-blur-md">
            <Container className="flex h-16 items-center justify-between gap-6 sm:h-20">
                <BrandMark />

                <DesktopNav />

                <div className="flex items-center gap-3 lg:gap-4">
                    <LanguageSwitch />

                    <WhatsappLink
                        message={useContent('whatsapp').consult}
                        className={cn(
                            buttonDark,
                            'hidden h-10 px-5 text-[13px] lg:inline-flex',
                        )}
                    >
                        {t.consult}
                        <ArrowRight className="size-3.5" />
                    </WhatsappLink>

                    <Sheet open={open} onOpenChange={setOpen}>
                        <SheetTrigger
                            className="text-ink -mr-2 flex size-11 items-center justify-center lg:hidden"
                            aria-label={t.openMenu}
                        >
                            <Menu className="size-6" strokeWidth={1.5} />
                        </SheetTrigger>
                        <SheetContent
                            side="right"
                            className="border-line bg-paper text-ink w-[300px] p-6"
                        >
                            <SheetTitle className="sr-only">Menu</SheetTitle>
                            <nav
                                aria-label={t.nav}
                                className="mt-10 flex flex-col"
                            >
                                {links.map((item) => (
                                    <a
                                        key={item.id}
                                        href={sectionHref(locale, item.id)}
                                        onClick={() => setOpen(false)}
                                        className="border-line border-b py-4 text-[22px] font-light tracking-[-0.02em]"
                                    >
                                        {t.menu[item.id]}
                                    </a>
                                ))}
                            </nav>
                            <WhatsappLink
                                message={useContent('whatsapp').consult}
                                className={cn(buttonPrimary, 'mt-8 w-full')}
                            >
                                {t.consultWhatsapp}
                                <ArrowRight className="size-4" />
                            </WhatsappLink>
                        </SheetContent>
                    </Sheet>
                </div>
            </Container>
        </header>
    );
}
