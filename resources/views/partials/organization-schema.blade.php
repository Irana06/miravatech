@php
    // Tells search engines who runs the site and what it offers. Facts only: no ratings or prices.
    $contact = config('miravatech');
    $schema = array_filter([
        '@context' => 'https://schema.org',
        '@type' => 'ProfessionalService',
        'name' => 'Miravatech',
        'url' => url('/'),
        'logo' => url('/apple-touch-icon.png'),
        'image' => url('/images/og.jpg'),
        'description' => $english
            ? 'Professional developer team for websites, mobile apps and servers.'
            : 'Tim developer profesional untuk website, aplikasi mobile, dan server.',
        'email' => $contact['email'],
        'telephone' => $contact['whatsapp'] ? '+'.preg_replace('/^0/', '62', preg_replace('/\D/', '', $contact['whatsapp'])) : null,
        'sameAs' => $contact['instagram'] ? ['https://instagram.com/'.ltrim($contact['instagram'], '@')] : null,
        'areaServed' => 'ID',
        'founder' => [
            ['@type' => 'Person', 'name' => 'Yushika', 'url' => 'https://founder.miravatech.dev'],
            ['@type' => 'Person', 'name' => 'Lumiva', 'url' => 'https://cofounder.miravatech.dev'],
        ],
        'makesOffer' => collect(App\Enums\ServiceEnum::cases())
            ->reject(fn ($service) => $service === App\Enums\ServiceEnum::Other)
            ->map(fn ($service) => ['@type' => 'Offer', 'itemOffered' => ['@type' => 'Service', 'name' => $service->label(app()->getLocale())]])
            ->values(),
    ]);
@endphp
<script type="application/ld+json">{!! json_encode($schema, JSON_HEX_TAG | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR) !!}</script>
