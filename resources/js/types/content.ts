/**
 * The texts of the public site in the current language, one entry per section.
 * Mirrors App\Content\Schema: change both together.
 */
export type SiteTexts = {
    hero: {
        lines: string[];
        intro: string;
        audienceLabel: string;
        audience: string;
        stackLabel: string;
        stack: string;
        consult: string;
        packages: string;
        meaning: string;
    };
    services: {
        title: string;
        intro: string;
        services: {
            title: string;
            description: string;
            tags: string[];
            kanji: string | null;
        }[];
        label: string;
    };
    process: {
        title: string;
        steps: {
            title: string;
            description: string;
            kanji: string;
            romaji: string;
        }[];
        label: string;
    };
    pricing: {
        title: string;
        intro: string;
        startingPrices: string;
        hiddenPrices: string;
        orderNote: string;
        label: string;
        tabs: string;
        perMonth: string;
        recommended: string;
        price: string;
        from: string;
        custom: string;
        soon: string;
        order: string;
        discuss: string;
        ask: string;
    };
    aftercare: {
        title: string;
        intro: string;
        options: {
            title: string;
            badge: string | null;
            description: string;
            kanji: string | null;
        }[];
    };
    status: {
        title: string;
        intro: string;
        exampleTitle: string;
        examplePackage: string;
        exampleNote: string;
        exampleBrief: string;
        exampleDesign: string;
        label: string;
        badge: string;
    };
    portfolio: {
        title: string;
        label: string;
        clients: string;
        soon: string;
        story: string;
    };
    about: {
        title: string;
        who: string;
        name: string;
        team: {
            name: string;
            role: string;
            url: string | null;
        }[];
        expertise: {
            area: string;
            tools: string;
        }[];
        roots: {
            root: string;
            meaning: string;
            ja: string;
        }[];
        label: string;
    };
    faq: {
        title: string;
        intro: string;
        items: {
            question: string;
            answer: string;
        }[];
    };
    contact: {
        title: string;
        chat: string;
        serviceNames: {
            website: string;
            mobile: string;
            server: string;
            recovery: string;
            integration: string;
            other: string;
        };
        label: string;
        whatsapp: string;
        replyHours: string;
        replyWithin: string;
        name: string;
        service: string;
        choose: string;
        message: string;
        hint: string;
        submit: string;
        use: string;
        privacy: string;
        sent: string;
        reply: string;
        another: string;
        failed: string;
        errors: {
            name: string;
            email: string;
            service: string;
            messageLong: string;
            message: string;
            throttled: string;
        };
    };
    company: {
        whatsapp: string | null;
        email: string;
        instagram: string | null;
        hours: string | null;
        terms: string;
    };
    navigation: {
        menu: {
            layanan: string;
            proses: string;
            paket: string;
            portofolio: string;
            status: string;
            faq: string;
        };
        consult: string;
        consultWhatsapp: string;
        footer: {
            about: string;
            services: string;
            portfolio: string;
            status: string;
            team: string;
            faq: string;
            contact: string;
            privacy: string;
        };
        home: string;
        nav: string;
        openMenu: string;
    };
    privacy: {
        title: string;
        description: string;
        sections: {
            heading: string;
            text: string;
        }[];
        rights: string;
        request: string;
        viaWhatsapp: string;
        outcome: string;
        since: string;
    };
    seo: {
        title: string;
        description: string;
        shareTitle: string;
        shareDescription: string;
        business: string;
        fallback: string;
    };
    whatsapp: {
        consult: string;
        package: string;
    };
    statusPage: {
        title: string;
        intro: string;
        help: string;
        statuses: {
            pending: string;
            design: string;
            development: string;
            review: string;
            completed: string;
            cancelled: string;
        };
        cancelled: string;
        review: {
            title: string;
            intro: string;
            quote: string;
            name: string;
            role: string;
            consent: string;
            submit: string;
            thanks: string;
        };
        pageTitle: string;
        label: string;
        codeLabel: string;
        check: string;
        current: string;
        note: string;
        notFound: string;
        ask: string;
        message: string;
        errors: {
            quote: string;
            name: string;
            role: string;
            consent: string;
        };
    };
    casePage: {
        back: string;
        visit: string;
        ask: string;
        tools: string;
        results: string;
        gallery: string;
        next: string;
    };
};

/** A portfolio project. `hasPage` is true once its case study has a section. */
export type PortfolioProject = {
    slug: string;
    hasPage: boolean;
    title: string;
    category: string;
    summary: string;
    highlights: string[];
    image: string;
    imageEn: string | null;
    alt: string;
    url: string | null;
    comingSoon: string | null;
    sections: {
        heading: string;
        text: string;
    }[];
    tools: string[];
    results: {
        value: string;
        label: string;
    }[];
    gallery: {
        image: string;
        alt: string;
        caption: string | null;
    }[];
};

/** What the home page shows of a project. */
export type PortfolioCard = Pick<
    PortfolioProject,
    | 'slug'
    | 'hasPage'
    | 'title'
    | 'category'
    | 'summary'
    | 'highlights'
    | 'image'
    | 'alt'
    | 'url'
    | 'comingSoon'
>;
