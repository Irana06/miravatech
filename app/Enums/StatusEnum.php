<?php

namespace App\Enums;

enum StatusEnum: string
{
    case Pending = 'pending';
    case Design = 'design';
    case Development = 'development';
    case Review = 'review';
    case Completed = 'completed';
    case Cancelled = 'cancelled';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $status) => ['value' => $status->value, 'label' => $status->label()],
            self::cases(),
        );
    }

    public function label(string $locale = 'id'): string
    {
        [$indonesian, $english] = match ($this) {
            self::Pending => ['Brief diterima', 'Brief received'],
            self::Design => ['Desain', 'Design'],
            self::Development => ['Development', 'Development'],
            self::Review => ['Review & revisi', 'Review & revisions'],
            self::Completed => ['Online & serah terima', 'Online & handover'],
            self::Cancelled => ['Dibatalkan', 'Cancelled'],
        };

        return $locale === 'en' ? $english : $indonesian;
    }
}
