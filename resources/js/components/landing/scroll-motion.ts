import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Smooth scroll and the scroll-linked scenes of the public pages. Elements
 * opt in with a data attribute: data-split, data-sink, data-progress and
 * data-drift. Loaded after the page is up, and never for reduced motion.
 *
 * Returns the cleanup, which puts every element back as it was.
 */
export function startScrollMotion() {
    const media = gsap.matchMedia();

    media.add('(prefers-reduced-motion: no-preference)', () => {
        const lenis = new Lenis({ anchors: true });
        const raf = (time: number) => lenis.raf(time * 1000);

        lenis.on('scroll', () => ScrollTrigger.update());
        gsap.ticker.add(raf);
        gsap.ticker.lagSmoothing(0);

        splitHeadlines();
        sinkMark();
        drawSteps();
        driftLayers();

        return () => {
            gsap.ticker.remove(raf);
            lenis.destroy();
        };
    });

    return () => media.revert();
}

/** Headlines rise line by line from behind a mask. */
function splitHeadlines() {
    gsap.utils
        .toArray<HTMLElement>('[data-split]')
        // One that is already on screen would blink out and rise again.
        .filter((el) => el.getBoundingClientRect().top > window.innerHeight)
        .forEach((el) => {
            SplitText.create(el, {
                type: 'lines',
                mask: 'lines',
                linesClass: 'split-line',
                autoSplit: true,
                onSplit: (split) =>
                    gsap.from(split.lines, {
                        yPercent: 110,
                        duration: 1.3,
                        ease: 'expo.out',
                        stagger: 0.12,
                        scrollTrigger: { trigger: el, start: 'top 92%' },
                    }),
            });
        });
}

/** The hero mark sets behind the horizon as the page scrolls away. */
function sinkMark() {
    gsap.utils.toArray<HTMLElement>('[data-sink]').forEach((el) => {
        gsap.to(el, {
            yPercent: 70,
            ease: 'none',
            scrollTrigger: {
                trigger: el.closest('section'),
                start: 'top top',
                end: 'bottom top',
                scrub: true,
            },
        });
    });
}

/** The four process lines draw one after another with the scroll. */
function drawSteps() {
    const lines = gsap.utils.toArray<HTMLElement>('[data-progress]');

    if (lines.length === 0) {
        return;
    }

    gsap.timeline({
        scrollTrigger: {
            trigger: lines[0].closest('ol'),
            start: 'top 90%',
            end: 'bottom 85%',
            scrub: 0.6,
        },
    }).fromTo(lines, { scaleX: 0 }, { scaleX: 1, ease: 'none', stagger: 0.5 });
}

/** Layers that drift by data-drift percent of their own height. */
function driftLayers() {
    gsap.utils.toArray<HTMLElement>('[data-drift]').forEach((el) => {
        const drift = Number(el.dataset.drift);

        // Images are enlarged just enough that the drift never shows an edge.
        if (el.querySelector('img')) {
            gsap.set(el, { scale: 1 + (drift * 2) / 100 });
        }

        gsap.fromTo(
            el,
            { yPercent: -drift },
            {
                yPercent: drift,
                ease: 'none',
                scrollTrigger: {
                    trigger: el.parentElement,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                },
            },
        );
    });
}
