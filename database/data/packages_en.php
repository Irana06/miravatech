<?php

// English text for the standard categories and packages, keyed by slug. Used by
// the seeder and once by the migration that adds the English columns.
return [
    'categories' => [
        'website' => 'Website',
        'aplikasi-mobile' => 'Mobile App',
        'maintenance' => 'Maintenance',
        'perbaikan' => 'Repair & Integration',
    ],
    'products' => [
        'website-ume' => [
            'tagline_en' => 'Small business & personal',
            'features_en' => [
                'Landing page or company profile',
                'Clean layout on phone & desktop',
                'WhatsApp button & Google Maps',
                'Help with domain & hosting setup',
            ],
        ],
        'website-take' => [
            'tagline_en' => 'Growing businesses',
            'features_en' => [
                'Multi-page website + admin panel',
                'Product catalog or blog you manage yourself',
                'Basic SEO & page speed',
            ],
        ],
        'website-matsu' => [
            'tagline_en' => 'Industry, corporate & institutions',
            'features_en' => [
                'Custom web system (Laravel + React)',
                'Dashboard, reports & user management',
                'API & payment gateway integration',
                'Server deployment + CI/CD',
            ],
        ],
        'mobile-ume' => [
            'tagline_en' => 'Simple app',
            'features_en' => [
                'Up to 6 app screens',
                'Data stored on the phone, works offline',
                'APK file ready to install on Android',
            ],
        ],
        'mobile-take' => [
            'tagline_en' => 'App with accounts & server',
            'features_en' => [
                'Login & user accounts',
                'Backend & API (Laravel)',
                'Notifications',
                'Release on the Google Play Store',
            ],
        ],
        'mobile-matsu' => [
            'tagline_en' => 'Custom app',
            'features_en' => [
                'Features built around your business',
                'Payments & integration with other systems',
                'Release on the Play Store & App Store',
            ],
        ],
        'maintenance-ume' => [
            'tagline_en' => 'Keeps your website safe',
            'features_en' => [
                'Weekly backup',
                'Security updates',
                '24-hour uptime monitoring',
                'Monthly report',
            ],
        ],
        'maintenance-take' => [
            'tagline_en' => 'Active business websites',
            'features_en' => [
                'Everything in Ume',
                'Hosting on Miravatech servers, SSL included',
                'Bug fixes & small changes, up to 2 hours a month',
                'Daily backup',
            ],
        ],
        'maintenance-matsu' => [
            'tagline_en' => 'Systems that must keep running',
            'features_en' => [
                'Everything in Take',
                'Fully managed dedicated server / VPS',
                'Changes & development, up to 6 hours a month',
                'Priority response',
            ],
        ],
        'pemulihan-website' => [
            'name_en' => 'Website Recovery',
            'tagline_en' => 'Hacked website',
            'features_en' => [
                'Malware & backdoor removal',
                'Security holes closed',
                'Website back online',
                'Report on what happened',
            ],
        ],
        'perbaikan-bug' => [
            'name_en' => 'Bug Fixing',
            'tagline_en' => 'Errors, slow or down',
            'features_en' => [
                'Find the root cause',
                'Website or server repair',
                'Short explanation of what was fixed',
            ],
        ],
        'integrasi-sistem' => [
            'name_en' => 'System Integration',
            'tagline_en' => 'Payment gateway & API',
            'features_en' => [
                'Payment gateway (Midtrans and others)',
                'Third-party APIs',
                'Data sync between systems',
            ],
        ],
    ],
];
