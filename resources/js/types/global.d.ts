import type { Auth } from '@/types/auth';
import type { Contact } from '@/types/landing';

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
            contact: Contact;
            sidebarOpen: boolean;
            locale: string;
            /** This page in each language, or null when it has only one. */
            languages: { id: string; en: string } | null;
            [key: string]: unknown;
        };
    }
}
