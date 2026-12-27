{{-- Sent as plain text, so nothing here is escaped or rendered as HTML. --}}
@php
    $en = $project->locale === 'en';
    $url = route($en ? 'en.project-status' : 'project-status', ['kode' => $project->project_code]);
    $status = app(\App\Content\SiteContent::class)->text('statusPage', "statuses.{$project->status->value}", $project->locale);
    $done = $project->status === \App\Enums\StatusEnum::Completed;
@endphp
@if ($en)
Hello {!! $project->clientName() !!},

There is an update on your project "{!! $project->title !!}".

Status: {!! $status !!}
@else
Halo {!! $project->clientName() !!},

Ada kabar terbaru untuk project "{!! $project->title !!}".

Status: {!! $status !!}
@endif
@if ($comment)

{!! $comment !!}
@endif

@if ($en)
See the progress{!! $done ? ' and leave a review' : '' !!}: {!! $url !!}

Reply to this email if you have questions.
@else
Lihat progresnya{!! $done ? ' dan tulis ulasan' : '' !!}: {!! $url !!}

Balas email ini jika ada pertanyaan.
@endif

Miravatech
