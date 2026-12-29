@php
    $directory ??= "/projects/portfolio/galleries/{$slug}";
    $captions ??= $project['screens'] ?? [];
    $projects = config('portfolio.projects');
    $slugs = array_keys($projects);
    $nextSlug = $slugs[(array_search($slug, $slugs, true) + 1) % count($slugs)];
    $nextUrl = route('projects.show', $nextSlug);
    $imageCount = collect($gallery)->reject(fn ($file) => str_ends_with(strtolower($file), '.mp4'))->count();
@endphp

<x-layouts.app :title="$pageTitle ?? $project['title'].' — DUO Estudio'">
    <div class="project-page">
        <header class="project-nav container">
            <div class="brand">
                <a href="{{ route('home', absolute: false) }}" aria-label="DUO Estudio, inicio"><span class="nav-wordmark">dúo<span>®</span></span></a>
                <x-motion-toggle />
            </div>
            <a href="{{ route('home', absolute: false) }}#trabajo" class="project-link">Volver a proyectos</a>
        </header>

        <main>
            <section class="project-hero container">
                <div class="project-meta">
                    <p>{{ $project['category'] }}</p>
                    @isset($project['year'])
                        <time datetime="{{ $project['year'] }}">{{ $project['year'] }}</time>
                    @endisset
                    @isset($project['website'])
                        <a href="{{ $project['website'] }}" class="project-link" target="_blank" rel="noopener noreferrer"
                           aria-label="Visitar sitio de {{ $project['title'] }} en otra pestaña">Visitar sitio</a>
                    @endisset
                </div>
                <h1>{{ $project['title'] }}</h1>
                <div class="project-summary">
                    <div>
                        @isset($statement)
                            <h2>{{ $statement }}</h2>
                        @endisset
                        <p>{{ $project['description'] }}</p>
                    </div>
                    <ul aria-label="Servicios">
                        @foreach ($project['services'] as $service)
                            <li>{{ $service }}</li>
                        @endforeach
                    </ul>
                </div>
            </section>

            <section @class(['imported-project-gallery', 'container', 'is-photography' => $project['category'] === 'Fotografía', 'is-web' => isset($project['screens'])]) aria-label="Galería de {{ $project['title'] }}">
                @foreach ($gallery as $index => $media)
                    @php $src = "{$directory}/{$media}"; @endphp
                    @if (str_ends_with(strtolower($media), '.mp4'))
                        <video class="reveal" src="{{ $src }}" controls playsinline preload="metadata" aria-label="{{ $project['title'] }}"></video>
                    @else
                        @php
                            [$width, $height] = getimagesize(public_path($src));
                            $alt = $captions[$media] ?? $project['title'].' — imagen '.($index + 1);
                        @endphp
                        <a href="{{ $src }}" class="project-shot reveal" style="--ratio: {{ $width / $height }}"
                           aria-label="Ampliar {{ $alt }}" aria-haspopup="dialog" data-gallery-item>
                            <img src="{{ $src }}" width="{{ $width }}" height="{{ $height }}" alt="{{ $alt }}"
                                 loading="{{ $index < 2 ? 'eager' : 'lazy' }}" decoding="async">
                        </a>
                    @endif
                @endforeach
            </section>

            @if ($imageCount)
                <dialog class="gallery-lightbox" data-gallery-lightbox aria-label="Imágenes de {{ $project['title'] }}">
                    <div class="gallery-lightbox__bar">
                        <span aria-hidden="true">{{ $project['title'] }}</span>
                        <button type="button" data-gallery-close autofocus>Cerrar</button>
                    </div>
                    <div class="gallery-lightbox__stage" data-gallery-stage></div>
                    <div class="gallery-lightbox__bar">
                        @if ($imageCount > 1)
                            <button type="button" data-gallery-prev>Anterior</button>
                            <span data-gallery-counter aria-live="polite" aria-atomic="true"></span>
                            <button type="button" data-gallery-next>Siguiente</button>
                        @endif
                    </div>
                </dialog>
            @endif
            <footer class="project-footer container">
                <a class="project-successor reveal" href="{{ $nextUrl }}">
                    <span>Siguiente proyecto</span>
                    <strong>{{ $projects[$nextSlug]['title'] }}</strong>
                </a>
                <div class="project-inquiry">
                    <div>
                        <p>¿Tienes un proyecto en mente?</p>
                        <h2>Construyamos algo que destaque.</h2>
                    </div>
                    <a href="{{ route('home', absolute: false) }}#contacto" class="project-link">Hablemos</a>
                </div>
            </footer>
        </main>
    </div>
</x-layouts.app>
