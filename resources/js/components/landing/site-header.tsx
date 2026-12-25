import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Menu } from 'lucide-react';
import * as m from 'motion/react-m';
import { useEffect, useRef, useState } from 'react';
import { MiravaLogo } from '@/components/landing/brand';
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
import { portfolio } from '@/data/portfolio';
import { cn } from '@/lib/utils';
import { CONSULT_MESSAGE } from '@/lib/whatsapp';
import { home } from '@/routes';

const navItems = [
    { label: 'Layanan', href: '/#layanan' },
    { label: 'Proses', href: '/#proses' },
    { label: 'Paket', href: '/#paket' },
    ...(portfolio.length > 0
        ? [{ label: 'Portofolio', href: '/#portofolio' }]
        : []),
    { label: 'Cek Status', href: '/#status' },
    { label: 'FAQ', href: '/#faq' },
];

export function BrandMark({ className }: { className?: string }) {
    return (
        <Link
            href={home()}
            viewTransition
            className={cn('flex items-center', className)}
            aria-label="Miravatech, ke beranda"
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
    const ref = useRef<HTMLElement>(null);
    const [active, setActive] = useState<{
        href: string;
        x: number;
        width: number;
    } | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                for (const { target, isIntersecting } of entries) {
                    const href = `/#${target.id}`;
                    const link = ref.current?.querySelector<HTMLElement>(
                        `[href="${href}"]`,
                    );

                    if (isIntersecting && link) {
                        setActive({
                            href,
                            x: link.offsetLeft,
                            width: link.offsetWidth,
                        });
                    } else {
                        setActive((now) => (now?.href === href ? null : now));
                    }
                }
            },
            // Only a thin band in the middle of the screen counts as "reading".
            { rootMargin: '-45% 0px -54% 0px' },
        );

        for (const { href } of navItems) {
            const section = document.getElementById(href.slice(2));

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
            aria-label="Navigasi utama"
            className="relative hidden items-center gap-9 text-[14px] lg:flex"
        >
            {navItems.map((item) => (
                <a
                    key={item.href}
                    href={item.href}
                    aria-current={
                        active?.href === item.href ? 'location' : undefined
                    }
                    className="text-ink-muted hover:text-ink aria-[current]:text-ink link-sweep py-1 transition-colors"
                >
                    {item.label}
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

    return (
        <header className="border-line bg-paper/85 sticky top-0 z-40 border-b backdrop-blur-md">
            <Container className="flex h-16 items-center justify-between gap-6 sm:h-20">
                <BrandMark />

                <DesktopNav />

                <WhatsappLink
                    message={CONSULT_MESSAGE}
                    className={cn(
                        buttonDark,
                        'hidden h-10 px-5 text-[13px] lg:inline-flex',
                    )}
                >
                    Konsultasi
                    <ArrowRight className="size-3.5" />
                </WhatsappLink>

                <Sheet open={open} onOpenChange={setOpen}>
                    <SheetTrigger
                        className="text-ink -mr-2 flex size-11 items-center justify-center lg:hidden"
                        aria-label="Buka menu"
                    >
                        <Menu className="size-6" strokeWidth={1.5} />
                    </SheetTrigger>
                    <SheetContent
                        side="right"
                        className="border-line bg-paper text-ink w-[300px] p-6"
                    >
                        <SheetTitle className="sr-only">Menu</SheetTitle>
                        <nav
                            aria-label="Navigasi utama"
                            className="mt-10 flex flex-col"
                        >
                            {navItems.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setOpen(false)}
                                    className="border-line border-b py-4 text-[22px] font-light tracking-[-0.02em]"
                                >
                                    {item.label}
                                </a>
                            ))}
                        </nav>
                        <WhatsappLink
                            message={CONSULT_MESSAGE}
                            className={cn(buttonPrimary, 'mt-8 w-full')}
                        >
                            Konsultasi via WhatsApp
                            <ArrowRight className="size-4" />
                        </WhatsappLink>
                    </SheetContent>
                </Sheet>
            </Container>
        </header>
    );
}
