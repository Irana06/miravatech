<?php

namespace App\Enums;

enum LeadSourceEnum: string
{
    case Form = 'form';
    case WhatsApp = 'whatsapp';
    case Instagram = 'instagram';
    case Referral = 'referral';
    case Other = 'other';

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $source) => ['value' => $source->value, 'label' => $source->label()],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Form => 'Formulir website',
            self::WhatsApp => 'WhatsApp',
            self::Instagram => 'Instagram',
            self::Referral => 'Rekomendasi',
            self::Other => 'Lainnya',
        };
    }
}
