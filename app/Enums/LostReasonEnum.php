<?php

namespace App\Enums;

enum LostReasonEnum: string
{
    case Price = 'price';
    case Timing = 'timing';
    case Competitor = 'competitor';
    case NoReply = 'no_reply';
    case OutOfScope = 'out_of_scope';
    case Other = 'other';

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $reason) => ['value' => $reason->value, 'label' => $reason->label()],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::Price => 'Harga tidak cocok',
            self::Timing => 'Waktu belum tepat',
            self::Competitor => 'Memilih penyedia lain',
            self::NoReply => 'Tidak membalas',
            self::OutOfScope => 'Di luar layanan kami',
            self::Other => 'Lainnya',
        };
    }
}
