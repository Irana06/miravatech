import type { Locale } from '@/lib/locale';

export type Contact = {
    whatsapp: string | null;
    email: string | null;
    instagram: string | null;
    business_hours: string | null;
};

export type PackageProduct = {
    id: string;
    name: string;
    slug: string;
    tagline: string | null;
    /** Decimal string, or null when the price depends on the brief. */
    price: string | null;
    features: string[];
    wa_template: string | null;
    is_featured: boolean;
};

export type PackageCategory = {
    id: string;
    name: string;
    slug: string;
    products: PackageProduct[];
};

export type ClientReview = {
    id: string;
    name: string;
    role: string | null;
    /** The client's own words, in the language they wrote them. */
    quote: string;
    locale: Locale;
};

export type ProjectTimelineStep = {
    status: string;
    label: string;
    reached_at: string | null;
};

export type ProjectStatus = {
    code: string;
    title: string;
    package: string | null;
    status: string;
    status_label: string;
    timeline: ProjectTimelineStep[];
    /** Whether the client can leave a review, or already did. */
    review?: 'open' | 'sent' | null;
    latest_note: { comment: string; date: string | null } | null;
};
