{{-- Sent as plain text, so nothing here is escaped or rendered as HTML. --}}
Nama: {!! $lead->name !!}
Email: {!! $lead->email !!}
Layanan: {!! $lead->service->label() !!}

{!! $lead->need !!}

Catat perkembangannya di admin: {!! route('admin.leads.show', $lead) !!}

--
Dikirim lewat formulir kontak miravatech.dev. Balas email ini untuk menjawab langsung.
