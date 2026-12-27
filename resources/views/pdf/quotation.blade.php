@php
    $en = $quotation->locale === 'en';
    $date = fn ($value) => $value?->settings(['locale' => $quotation->locale])->translatedFormat('j F Y');
    $company = app(\App\Content\SiteContent::class)->get('company', $quotation->locale);
    $phone = $company['whatsapp'];
@endphp
<!DOCTYPE html>
<html lang="{{ $quotation->locale }}">
<head>
    <meta charset="utf-8">
    <title>{{ $quotation->number }}</title>
    {{-- dompdf reads CSS 2.1, so the layout uses tables. --}}
    <style>
        @page { margin: 22mm 20mm; }
        body { font-family: 'DejaVu Sans', sans-serif; font-size: 9.5pt; line-height: 1.5; color: #161616; }
        table { width: 100%; border-collapse: collapse; }
        td, th { vertical-align: top; text-align: left; padding: 0; font-weight: normal; }
        h1 { font-size: 20pt; font-weight: normal; margin: 0; line-height: 1.2; }
        .soft { color: #5c5c5c; }
        .right { text-align: right; }
        .head { margin-bottom: 14mm; }
        .meta { margin-bottom: 10mm; }
        .items th { border-bottom: 1px solid #161616; padding: 0 0 2mm; color: #5c5c5c; font-size: 8.5pt; }
        .items td { border-bottom: 1px solid #dcdcdc; padding: 3mm 0; }
        .items .gap { padding-left: 5mm; white-space: nowrap; }
        .items tr { page-break-inside: avoid; }
        .totals { width: 80mm; margin: 5mm 0 0 auto; page-break-inside: avoid; }
        .totals td { padding: 1mm 0; }
        .totals .sum td { border-top: 1px solid #161616; padding-top: 3mm; font-size: 12pt; font-weight: bold; }
        .terms { margin-top: 12mm; page-break-inside: avoid; }
    </style>
</head>
<body>
    <table class="head">
        <tr>
            <td>
                <h1>{{ $en ? 'Quotation' : 'Penawaran' }}</h1>
                <span class="soft">{{ $quotation->number }}</span>
            </td>
            <td class="right">
                <strong>Miravatech</strong><br>
                <span class="soft">
                    miravatech.dev<br>
                    {{ $company['email'] }}
                    @if ($phone)<br>WhatsApp +{{ $phone }}@endif</span>
            </td>
        </tr>
    </table>

    <table class="meta">
        <tr>
            <td>
                <span class="soft">{{ $en ? 'For' : 'Untuk' }}</span><br>
                {{ $quotation->lead->name }}
                @if ($quotation->lead->email)<br>{{ $quotation->lead->email }}@endif
                @if ($quotation->lead->phone)<br>{{ $quotation->lead->phone }}@endif
            </td>
            <td class="right">
                <span class="soft">{{ $en ? 'Date' : 'Tanggal' }}</span> {{ $date($quotation->created_at?->timezone('Asia/Jakarta')) }}<br>
                <span class="soft">{{ $en ? 'Valid until' : 'Berlaku sampai' }}</span> {{ $date($quotation->valid_until) }}
            </td>
        </tr>
    </table>

    <table class="items">
        <thead>
            <tr>
                <th>{{ $en ? 'Description' : 'Uraian' }}</th>
                <th class="right gap">{{ $en ? 'Qty' : 'Jumlah' }}</th>
                <th class="right gap">{{ $en ? 'Price' : 'Harga' }}</th>
                <th class="right gap">{{ $en ? 'Amount' : 'Total' }}</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($quotation->items as $item)
                <tr>
                    <td>{!! nl2br(e($item['description'])) !!}</td>
                    <td class="right gap">{{ $item['quantity'] }}</td>
                    <td class="right gap">{{ $quotation->money($item['price']) }}</td>
                    <td class="right gap">{{ $quotation->money($item['quantity'] * $item['price']) }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <table class="totals">
        @if ($quotation->discount > 0 || (float) $quotation->tax_rate > 0)
            <tr>
                <td class="soft">Subtotal</td>
                <td class="right">{{ $quotation->money($quotation->subtotal()) }}</td>
            </tr>
        @endif
        @if ($quotation->discount > 0)
            <tr>
                <td class="soft">{{ $en ? 'Discount' : 'Diskon' }}</td>
                <td class="right">-{{ $quotation->money($quotation->discount) }}</td>
            </tr>
        @endif
        @if ((float) $quotation->tax_rate > 0)
            <tr>
                <td class="soft">{{ $en ? 'VAT (PPN)' : 'PPN' }} {{ (float) $quotation->tax_rate }}%</td>
                <td class="right">{{ $quotation->money($quotation->tax()) }}</td>
            </tr>
        @endif
        <tr class="sum">
            <td>Total</td>
            <td class="right">{{ $quotation->money($quotation->total()) }}</td>
        </tr>
    </table>

    @if ($quotation->terms)
        <div class="terms">
            <span class="soft">{{ $en ? 'Payment terms' : 'Syarat pembayaran' }}</span><br>
            {!! nl2br(e($quotation->terms)) !!}
        </div>
    @endif
</body>
</html>
