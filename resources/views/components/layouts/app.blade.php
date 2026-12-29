<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? 'DUO Estudio — Diseño, tecnología e imagen' }}</title>
    <meta name="description" content="Estudio creativo y digital en Chile. Diseñamos sitios web, desarrollamos sistemas a medida y creamos identidades de marca, fotografía y video.">
    <meta property="og:title" content="{{ $title ?? 'DUO Estudio' }}">
    <meta property="og:description" content="Diseño, tecnología e imagen desde Chile. Conoce los proyectos de DUO Estudio.">
    <meta name="theme-color" content="#f6f4ef">
    <script>
        // Decide before the first paint so the opening animation starts on frame one.
        (() => {
            const root = document.documentElement;
            const system = matchMedia('(prefers-reduced-motion: reduce)');
            const url = new URL(location.href);
            let choice;
            try { choice = sessionStorage.getItem('duo.motion'); } catch {}
            if (url.searchParams.get('movimiento') === 'completo') {
                choice = 'full';
                url.searchParams.delete('movimiento');
                history.replaceState(history.state, '', url);
                try { sessionStorage.setItem('duo.motion', choice); } catch {}
            }
            if (choice) root.dataset.motionChoice = choice;
            root.dataset.motion = choice || (system.matches ? 'reduced' : 'full');
        })();
    </script>
    <link rel="icon" type="image/svg+xml" href="/duo.svg">
    <link rel="preload" as="font" href="{{ Vite::asset('resources/fonts/barlow-condensed-latin-700-normal.woff2') }}" type="font/woff2" crossorigin>
    <link rel="preload" as="font" href="{{ Vite::asset('resources/fonts/instrument-sans-latin-wght-normal.woff2') }}" type="font/woff2" crossorigin>
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    {{ $slot }}
    @unless (env('STATIC_EXPORT', false))
        @fluxScripts
    @endunless
</body>
</html>
