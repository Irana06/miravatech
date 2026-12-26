{{-- Sent as plain text, so nothing here is escaped or rendered as HTML. --}}
Prospek yang perlu dihubungi hari ini:

@foreach ($leads as $lead)
- {!! $lead->name !!} ({!! $lead->service->label() !!})
  Tahap: {!! $lead->stage->label() !!}
  Jadwal: {!! $lead->follow_up_on?->settings(['locale' => 'id'])->translatedFormat('j M Y') !!}
  {!! route('admin.leads.show', $lead) !!}

@endforeach
--
Ubah jadwal atau tahapnya di admin agar prospek ini tidak muncul lagi besok.
