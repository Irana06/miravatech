import type { Locale } from '@/lib/locale';

export type Option = {
    value: string;
    label: string;
};

export type SelectItem = {
    id: string;
    name: string;
};

export type Paginated<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    prev_page_url: string | null;
    next_page_url: string | null;
};

export type DashboardStats = {
    active: number;
    pending: number;
    completed: number;
    awaiting_payment: number;
};

export type RecentUpdate = {
    id: string;
    project_id: string;
    project_code: string;
    project_title: string;
    status: string;
    status_label: string;
    comment: string | null;
    created_at: string | null;
};

export type AdminCategory = {
    id: string;
    name: string;
    name_en: string | null;
    slug: string;
    description: string | null;
    sort_order: number;
};

export type AdminCategoryListItem = AdminCategory & {
    products_count: number;
};

export type AdminProduct = {
    id: string;
    category_id: string;
    name: string;
    name_en: string | null;
    slug: string;
    tagline: string | null;
    tagline_en: string | null;
    description: string | null;
    price: string | null;
    features: string[];
    features_en: string[];
    wa_template: string | null;
    is_featured: boolean;
    published: boolean;
    sort_order: number;
};

export type AdminProductListItem = {
    id: string;
    name: string;
    tagline: string | null;
    price: string | null;
    published: boolean;
    is_featured: boolean;
    sort_order: number;
    projects_count: number;
};

export type AdminProductGroup = {
    id: string;
    name: string;
    products: AdminProductListItem[];
};

export type AdminProjectListItem = {
    id: string;
    project_code: string;
    title: string;
    client: string | null;
    package: string | null;
    status: string;
    status_label: string;
    payment_status: string;
    payment_status_label: string;
    updated_at: string | null;
};

export type AdminProject = {
    id: string;
    project_code: string;
    title: string;
    brief: string | null;
    budget: string | null;
    product_id: string | null;
    payment_status: string;
    guest_name: string | null;
    guest_email: string | null;
    guest_phone: string | null;
    locale: Locale;
    has_account: boolean;
};

export type AdminProjectLog = {
    id: string;
    status: string;
    status_label: string;
    comment: string | null;
    created_at: string | null;
};

export type AdminProjectDetail = {
    id: string;
    project_code: string;
    title: string;
    brief: string | null;
    budget: string | null;
    status: string;
    status_label: string;
    payment_status: string;
    payment_status_label: string;
    package: string | null;
    client: {
        name: string | null;
        email: string | null;
        phone: string | null;
        has_account: boolean;
    };
    created_at: string | null;
    status_url: string;
    logs: AdminProjectLog[];
};

export type AdminLeadListItem = {
    id: string;
    name: string;
    contact: string | null;
    service: string;
    source: string;
    stage: string;
    stage_label: string;
    value: string | null;
    owner: string | null;
    follow_up: string | null;
    is_due: boolean;
    email_failed: boolean;
};

export type LeadStageTotal = Option & {
    count: number;
    total: number;
};

export type AdminLead = {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    service: string;
    need: string | null;
    source: string;
    locale: Locale;
    value: string | null;
    follow_up_on: string | null;
    owner_id: string | null;
};

export type AdminLeadActivity = {
    id: string;
    stage: string | null;
    stage_label: string | null;
    note: string | null;
    user: string | null;
    created_at: string | null;
};

export type AdminLeadDetail = {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    service: string;
    need: string | null;
    source: string;
    locale: Locale;
    stage: string;
    stage_label: string;
    lost_reason: string | null;
    value: string | null;
    owner: string | null;
    follow_up_on: string | null;
    follow_up: string | null;
    is_due: boolean;
    email_failed: boolean;
    created_at: string | null;
    project: { id: string; code: string } | null;
    quotations: AdminLeadQuotation[];
    activities: AdminLeadActivity[];
};

export type AdminLeadQuotation = {
    id: string;
    number: string;
    total: number;
    valid_until: string | null;
    sent_at: string | null;
};

/** `id`, `number` and `sent` are missing while the quotation is being created. */
export type AdminQuotation = {
    id?: string;
    number?: string;
    sent?: boolean;
    locale: Locale;
    items: { description: string; quantity: number; price: number }[];
    discount: number;
    tax_rate: string;
    terms: string | null;
    valid_until: string;
};

export type AdminReview = {
    id: string;
    name: string;
    role: string | null;
    quote: string;
    locale: Locale;
    approved: boolean;
    project: { id: string; title: string };
};

export type DashboardLeads = {
    due_count: number;
    open_value: number;
    won_value: number;
    due: {
        id: string;
        name: string;
        service: string;
        stage: string;
        stage_label: string;
        follow_up: string | null;
    }[];
    sources: { label: string; total: number; won: number }[];
};

/** A field definition from App\Content\Schema, drawn by ContentForm. */
export type ContentField = {
    type: 'text' | 'area' | 'lines' | 'url' | 'image' | 'group' | 'rows';
    label: string;
    localized?: boolean;
    optional?: boolean;
    small?: boolean;
    email?: boolean;
    hint?: string;
    min?: number;
    max?: number;
    /** What one row of a list is called. */
    item?: string;
    fields?: Record<string, ContentField>;
};

export type ContentSection = {
    key: string;
    title: string;
    description: string;
    notice: string | null;
    fields: Record<string, ContentField>;
    /** The address of a portfolio project, or null for any other section. */
    project: string | null;
};

export type ContentChange = {
    by: string | null;
    at: string | null;
};

export type ContentVersion = ContentChange & { id: number };

export type ContentListItem = {
    key: string;
    title: string;
    description: string;
    hidden: boolean;
    changed: ContentChange | null;
};

export type AdminPortfolioItem = {
    slug: string;
    key: string;
    published: boolean;
    title: string | null;
    category: string | null;
    image: string | null;
    has_page: boolean;
};
