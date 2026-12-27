import { usePage } from '@inertiajs/react';
import type { SiteTexts } from '@/types';

/**
 * The texts of a section in the page language. They are edited under Konten in
 * the admin, and the page only receives the sections it shows.
 */
export function useContent<K extends keyof SiteTexts>(key: K): SiteTexts[K] {
    const { content, site } = usePage().props;
    const texts = { ...site, ...content }[key];

    if (!texts) {
        throw new Error(`This page did not receive the "${key}" texts.`);
    }

    return texts as SiteTexts[K];
}

/** Home page sections that are switched on, in page order. */
export function useSections() {
    const sections = usePage().props.site?.sections ?? [];

    return {
        isVisible: (key: string) => sections.includes(key),
        /** The number shown next to a section heading. */
        numberOf: (key: string) => sections.indexOf(key) + 1,
    };
}

/** A blank line in the admin starts a new paragraph on the page. */
export function paragraphs(text: string): string[] {
    return text.split(/\n\s*\n/).map((part) => part.trim());
}
