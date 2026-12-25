@php
    $english = app()->getLocale() === 'en';
    $languages = $page['props']['languages'] ?? null;
@endphp
<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: #fafaf9;
            }

            html.dark {
                background-color: #0d0d0d;
            }
        </style>

        <link rel="icon" href="/favicon.svg" type="image/svg+xml">
        <link rel="icon" href="/favicon-32.png" type="image/png" sizes="32x32">
        <link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <meta name="theme-color" content="#111111">

        {{-- Link previews (WhatsApp, Facebook, LinkedIn, X) read these without running JavaScript. --}}
        <link rel="canonical" href="{{ url()->current() }}">
        @foreach ($languages ?? [] as $language => $url)
            <link rel="alternate" hreflang="{{ $language }}" href="{{ $url }}">
        @endforeach
        <meta property="og:type" content="website">
        <meta property="og:site_name" content="Miravatech">
        <meta property="og:url" content="{{ url()->current() }}">
        <meta property="og:title" content="{{ $english ? 'Miravatech · Website & App Development' : 'Miravatech · Jasa Pembuatan Website & Aplikasi' }}">
        <meta property="og:description" content="{{ $english ? 'Websites, mobile apps and servers for small businesses, industry and international clients.' : 'Website, aplikasi mobile, dan server untuk UMKM, industri, dan klien internasional.' }}">
        <meta property="og:image" content="{{ url('/images/og.jpg') }}">
        <meta property="og:image:width" content="1200">
        <meta property="og:image:height" content="630">
        <meta property="og:locale" content="{{ $english ? 'en_US' : 'id_ID' }}">
        <meta name="twitter:card" content="summary_large_image">

        @includeWhen($page['component'] === 'public/home', 'partials.organization-schema')

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        {{-- Only used when server rendering is off: otherwise each page sends its own. --}}
        <x-inertia::head>
            <meta name="description" content="{{ $english ? 'Miravatech, a professional developer team: websites (Laravel & React), mobile apps (Flutter), maintenance, hacked website recovery and system integration.' : 'Miravatech, tim developer profesional: jasa pembuatan website (Laravel & React), aplikasi mobile (Flutter), maintenance, pemulihan website kena hack, dan integrasi sistem.' }}">
            <title>{{ config('app.name', 'Laravel') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
