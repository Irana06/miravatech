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

const days: Record<string, string> = {
    Senin: 'Monday',
    Selasa: 'Tuesday',
    Rabu: 'Wednesday',
    Kamis: 'Thursday',
    Jumat: 'Friday',
    Sabtu: 'Saturday',
    Minggu: 'Sunday',
};

/**
 * When visitors can expect a reply. The hours are typed in Indonesian in .env.
 * A plain number means "replies within N hours".
 */
export function replyTime(hours: string, locale: Locale) {
    if (/^\d+$/.test(hours)) {
        return locale === 'en'
            ? `We reply within ${hours} hours.`
            : `Dibalas dalam ${hours} jam.`;
    }

    return locale === 'en'
        ? `We reply ${hours
              .replace(/\p{L}+/gu, (word) => days[word] ?? word)
              .replace('WIB', 'WIB (UTC+7)')}.`
        : `Balasan pada ${hours}.`;
}
