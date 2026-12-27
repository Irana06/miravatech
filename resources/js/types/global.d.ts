import type { Auth } from '@/types/auth';
import type { SiteTexts } from '@/types/content';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            /** Shared by every public page, null in the admin. */
            site:
                | (Pick<SiteTexts, 'navigation' | 'whatsapp'> & {
                      company: Omit<SiteTexts['company'], 'terms'>;
                      /** Visible home page sections, in page order. */
                      sections: string[];
                      services: string[];
                  })
                | null;
            /** The texts of the sections on this page. */
            content?: Partial<SiteTexts>;
            sidebarOpen: boolean;
            locale: string;
            /** This page in each language, or null when it has only one. */
            languages: { id: string; en: string } | null;
            [key: string]: unknown;
        };
    }
}
