@php
    // Tells search engines who runs the site and what it offers. Facts only: no ratings or prices.
    $content = app(App\Content\SiteContent::class);
    $contact = $content->get('company');
    $schema = array_filter([
        '@context' => 'https://schema.org',
        '@type' => 'ProfessionalService',
        'name' => 'Miravatech',
        'url' => url('/'),
        'logo' => url('/apple-touch-icon.png'),
        'image' => url('/images/og.jpg'),
        'description' => $content->text('seo', 'business'),
        'email' => $contact['email'],
        'telephone' => $contact['whatsapp'] ? '+'.preg_replace('/^0/', '62', preg_replace('/\D/', '', $contact['whatsapp'])) : null,
        'sameAs' => $contact['instagram'] ? ['https://instagram.com/'.ltrim($contact['instagram'], '@')] : null,
        'areaServed' => 'ID',
        'founder' => array_map(fn ($person) => array_filter(['@type' => 'Person', 'name' => $person['name'], 'url' => $person['url']]), $content->get('about')['team']),
        'makesOffer' => collect(App\Enums\ServiceEnum::cases())
            ->reject(fn ($service) => $service === App\Enums\ServiceEnum::Other)
            ->map(fn ($service) => ['@type' => 'Offer', 'itemOffered' => ['@type' => 'Service', 'name' => $content->text('contact', "serviceNames.{$service->value}")]])
            ->values(),
    ]);
@endphp
<script type="application/ld+json">{!! json_encode($schema, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) !!}</script>
