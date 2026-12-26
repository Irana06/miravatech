{{-- Sent as plain text, so nothing here is escaped or rendered as HTML. --}}
@php($date = $quotation->valid_until->settings(['locale' => $quotation->locale])->translatedFormat('j F Y'))
@if ($quotation->locale === 'en')
Hello {!! $quotation->lead->name !!},

Our quotation {!! $quotation->number !!} is attached. The total is {!! $quotation->money($quotation->total()) !!}, and the offer is valid until {!! $date !!}.

Reply to this email if you have questions or would like anything changed.

Miravatech
@else
Halo {!! $quotation->lead->name !!},

Terlampir penawaran {!! $quotation->number !!}. Totalnya {!! $quotation->money($quotation->total()) !!}, dan penawaran ini berlaku sampai {!! $date !!}.

Balas email ini jika ada pertanyaan atau ada yang ingin disesuaikan.

Miravatech
@endif
