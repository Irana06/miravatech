<?php

namespace App\Enums;

enum LeadStageEnum: string
{
    case New = 'new';
    case Contacted = 'contacted';
    case Discovery = 'discovery';
    case Quoted = 'quoted';
    case Negotiation = 'negotiation';
    case Won = 'won';
    case Lost = 'lost';

    /**
     * @return list<array{value: string, label: string}>
     */
    public static function options(): array
    {
        return array_map(
            fn (self $stage) => ['value' => $stage->value, 'label' => $stage->label()],
            self::cases(),
        );
    }

    public function label(): string
    {
        return match ($this) {
            self::New => 'Baru',
            self::Contacted => 'Dihubungi',
            self::Discovery => 'Diskusi kebutuhan',
            self::Quoted => 'Penawaran',
            self::Negotiation => 'Negosiasi',
            self::Won => 'Menang',
            self::Lost => 'Kalah',
        };
    }

    public function isClosed(): bool
    {
        return in_array($this, [self::Won, self::Lost], true);
    }
}
