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
    public static function options(): array
    {
        return array_map(
            fn (self $service) => ['value' => $service->value, 'label' => $service->label()],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Website => 'Pembuatan Website',
            self::Mobile => 'Aplikasi Mobile',
            self::Server => 'Deploy & Maintenance',
            self::Recovery => 'Pemulihan Website Kena Hack',
            self::Integration => 'Integrasi Sistem',
            self::Other => 'Lainnya',
        };
    }
}
