<?php

namespace App\Enums;

enum ServiceEnum: string
{
    case Website = 'website';
    case Mobile = 'mobile';
    case Server = 'server';
    case Recovery = 'recovery';
    case Integration = 'integration';
    case Other = 'other';

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(string $locale = 'id'): array
    {
        return array_map(
            fn (self $service) => ['value' => $service->value, 'label' => $service->label($locale)],
            self::cases(),
        );
    }

    public function label(string $locale = 'id'): string
    {
        [$indonesian, $english] = match ($this) {
            self::Website => ['Pembuatan Website', 'Website Development'],
            self::Mobile => ['Aplikasi Mobile', 'Mobile App'],
            self::Server => ['Deploy & Maintenance', 'Deployment & Maintenance'],
            self::Recovery => ['Pemulihan Website Kena Hack', 'Hacked Website Recovery'],
            self::Integration => ['Integrasi Sistem', 'System Integration'],
            self::Other => ['Lainnya', 'Something else'],
        };

        return $locale === 'en' ? $english : $indonesian;
    }
}
