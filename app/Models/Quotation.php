<?php

namespace App\Models;

use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\CarbonImmutable;
use Database\Factories\QuotationFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Amounts are whole Rupiah.
 *
 * @property string $id
 * @property string $lead_id
 * @property string $number
 * @property string $locale
 * @property list<array{description: string, quantity: int, price: int}> $items
 * @property int $discount
 * @property string $tax_rate
 * @property string|null $terms
 * @property CarbonImmutable $valid_until
 * @property CarbonImmutable|null $sent_at
 * @property CarbonImmutable|null $created_at
 * @property Lead $lead
 */
#[Fillable(['locale', 'items', 'discount', 'tax_rate', 'terms', 'valid_until', 'sent_at'])]
class Quotation extends Model
{
    /** @use HasFactory<QuotationFactory> */
    use HasFactory, HasUuids;

    /** The same payment terms as the FAQ (resources/js/data/faq.ts): change both together. */
    public const DEFAULT_TERMS = [
        'id' => 'DP 50% sebelum pengerjaan dimulai, pelunasan 50% setelah project selesai dan sebelum online atau serah terima.',
        'en' => '50% before work starts and 50% when the project is finished, before launch or handover.',
    ];

    public const VALID_DAYS = 14;

    /**
     * @var array<string, mixed>
     */
    protected $attributes = [
        'discount' => 0,
        'tax_rate' => 0,
    ];

    protected static function booted(): void
    {
        static::creating(function (Quotation $quotation) {
            $quotation->number ??= static::nextNumber();
        });
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'items' => 'array',
            'discount' => 'integer',
            'tax_rate' => 'decimal:2',
            'valid_until' => 'immutable_date',
            'sent_at' => 'immutable_datetime',
        ];
    }

    /**
     * Numbers restart every year, e.g. MRV-Q-2026-001.
     */
    public static function nextNumber(): string
    {
        $prefix = 'MRV-Q-'.now('Asia/Jakarta')->year.'-';
        $last = static::where('number', 'like', "{$prefix}%")
            ->pluck('number')
            ->max(fn (string $number) => (int) substr($number, strlen($prefix)));

        return $prefix.str_pad((string) ((int) $last + 1), 3, '0', STR_PAD_LEFT);
    }

    public function subtotal(): int
    {
        return array_sum(array_map(fn (array $item) => $item['quantity'] * $item['price'], $this->items));
    }

    public function tax(): int
    {
        return (int) round(($this->subtotal() - $this->discount) * (float) $this->tax_rate / 100);
    }

    public function total(): int
    {
        return $this->subtotal() - $this->discount + $this->tax();
    }

    /**
     * Format an amount for the client, in the quotation's language.
     */
    public function money(int $amount): string
    {
        return $this->locale === 'en'
            ? 'IDR '.number_format($amount)
            : 'Rp '.number_format($amount, 0, ',', '.');
    }

    public function pdf(): string
    {
        return Pdf::loadView('pdf.quotation', ['quotation' => $this])
            ->setPaper('a4')
            ->setOption('isFontSubsettingEnabled', true) // embeds only the letters used, about 40 times smaller
            ->output();
    }

    public function filename(): string
    {
        return "{$this->number}.pdf";
    }

    /**
     * @return BelongsTo<Lead, $this>
     */
    public function lead(): BelongsTo
    {
        return $this->belongsTo(Lead::class);
    }
}
