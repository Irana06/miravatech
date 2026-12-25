{{-- Sent as plain text, so nothing here is escaped or rendered as HTML. --}}
Nama: {!! $contactMessage->name !!}
Email: {!! $contactMessage->email !!}
Layanan: {!! $contactMessage->service->label() !!}

{!! $contactMessage->message !!}

--
Dikirim lewat formulir kontak miravatech.dev. Balas email ini untuk menjawab langsung.
