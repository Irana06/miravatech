import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { useMotionReady, useScrollMotion } from '@/components/landing/motion';
import { SiteFooter } from '@/components/landing/site-footer';
import { SiteHeader } from '@/components/landing/site-header';

// Loaded on the public pages only, so the admin panel never downloads it.
const motionFeatures = () =>
    import('@/components/landing/motion-features').then((r) => r.default);

export default function PublicLayout({ children }: { children: ReactNode }) {
    useMotionReady();
    useScrollMotion();

    return (
        <LazyMotion features={motionFeatures} strict>
            <MotionConfig reducedMotion="user">
                <div className="bg-paper text-ink flex min-h-screen flex-col">
                    <SiteHeader />
                    <main className="flex-1">{children}</main>
                    <SiteFooter />
                </div>
            </MotionConfig>
        </LazyMotion>
    );
}
