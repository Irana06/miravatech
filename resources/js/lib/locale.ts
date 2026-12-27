import { usePage } from '@inertiajs/react';
import { caseStudy, home, privacy, projectStatus } from '@/routes';
import { store as sendMessage } from '@/routes/contact';
import {
    caseStudy as caseStudyEn,
    home as homeEn,
    privacy as privacyEn,
    projectStatus as projectStatusEn,
} from '@/routes/en';
import { store as sendMessageEn } from '@/routes/en/contact';
import { store as sendReviewEn } from '@/routes/en/review';
import { store as sendReview } from '@/routes/review';

export type Locale = 'id' | 'en';

/** The language of the current public page, chosen by its URL. */
export function useLocale(): Locale {
    return usePage().props.locale === 'en' ? 'en' : 'id';
}

export const localRoutes = {
    id: { caseStudy, home, privacy, projectStatus, sendMessage, sendReview },
    en: {
        caseStudy: caseStudyEn,
        home: homeEn,
        privacy: privacyEn,
        projectStatus: projectStatusEn,
        sendMessage: sendMessageEn,
        sendReview: sendReviewEn,
    },
};

/** Link to a section of the home page, from any page. */
export function sectionHref(locale: Locale, id: string) {
    return `${locale === 'en' ? '/en' : '/'}#${id}`;
}
