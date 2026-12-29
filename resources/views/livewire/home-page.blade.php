@php
    $links = ['trabajo' => 'Proyectos', 'servicios' => 'Servicios', 'proceso' => 'Proceso'];
    $projects = config('portfolio.projects');
    $slides = [
        ['open-lab', 'Open Lab', '/projects/portfolio/open-lab-impresion.webp', '/projects/portfolio/open-lab-impresion.mp4'],
        ['coldtech', 'Coldtech', '/projects/coldtech/01-brand-system.webp'],
        ['ad50', 'AD50', '/projects/portfolio/ad50.webp'],
        ['kerastase-evento-final-2025', 'Kérastase · Barrio Italia', '/projects/portfolio/galleries/kerastase-evento-final-2025/kerastase-barrio-italia-248.webp'],
        ['ad-consulting', 'AD Consulting', '/projects/portfolio/ad-consulting.webp'],
    ];
    $covers = [
        'kerastase-gloss-absolu-creme' => 'galleries/kerastase-gloss-absolu-creme/Kerastase-Mayo2026-474.webp',
        'kerastase-evento-final-2025' => 'galleries/kerastase-evento-final-2025/kerastase-barrio-italia-102.webp',
        'wlstudio-woman-secret' => 'galleries/wlstudio-woman-secret/WLS-Sky-Costanera-313.webp',
        'wls-las-majadas' => 'galleries/wls-las-majadas/WLS-Las-Majadas-366.webp',
        'uriage-evento-zapallar' => 'uriage-poster.jpg',
    ];
    $services = [
        ['Sistemas a medida', 'Desarrollamos sitios web, plataformas y aplicaciones que se adaptan a la forma en que trabaja tu equipo.', 'Aplicaciones web · Paneles de control · API'],
        ['Imagen corporativa', 'Diseñamos identidades que se reconocen en una etiqueta, en la calle y en una pantalla.', 'Logotipos · Sistemas visuales · Manuales de marca'],
        ['Automatizaciones', 'Conectamos las herramientas que ya usas para que los datos lleguen a tiempo y las tareas repetitivas se hagan solas.', 'Flujos de trabajo · Bots · Integraciones'],
        ['Foto y video', 'Desde la dirección de arte hasta el último corte, producimos imágenes para campañas, productos y eventos.', 'Fotografía · Producción audiovisual · Edición'],
    ];
    $steps = [
        ['Descubrimos', 'Conversamos sobre tu negocio, tu público y lo que quieres cambiar.'],
        ['Diseñamos', 'Acordamos una dirección creativa, los plazos y qué vas a recibir.'],
        ['Construimos', 'Compartimos avances y probamos contigo cada parte del proyecto.'],
        ['Lanzamos', 'Entregamos el trabajo, acompañamos el estreno y afinamos los detalles.'],
    ];
@endphp

<div class="site-shell" id="top" tabindex="-1">
    <header class="site-header">
        <div class="nav-wrap">
            <div class="brand">
                <a href="#top" aria-label="DUO Estudio, inicio" class="nav-wordmark">dúo<span>®</span></a>
                <x-motion-toggle />
            </div>
            <nav class="desktop-nav" aria-label="Navegación principal">
                @foreach ($links as $id => $label)
                    <a href="#{{ $id }}" class="nav-link">{{ $label }}</a>
                @endforeach
            </nav>
            <a href="#contacto" class="contact-link"><span></span>Hablemos</a>
            <button type="button" class="menu-toggle" data-menu-toggle aria-label="Abrir menú" aria-expanded="false" aria-controls="mobile-navigation">
                <span></span><span></span>
            </button>
        </div>
        <nav id="mobile-navigation" class="mobile-nav" data-mobile-menu data-lenis-prevent aria-label="Navegación móvil" aria-hidden="true" inert>
            @foreach ($links + ['contacto' => 'Contacto'] as $id => $label)
                <a href="#{{ $id }}" style="--order:{{ $loop->index }}">{{ $label }}</a>
            @endforeach
            <x-motion-toggle />
        </nav>
    </header>

    <main>
        <section class="hero" aria-label="DUO Estudio" data-hero>
            <div class="hero-photos" aria-hidden="true">
                @foreach ($slides as $slide)
                    <div class="hero-photo {{ $loop->first ? 'is-active' : '' }}" data-slide="{{ $slide[0] }}">
                        <div class="hero-frame">
                            @isset($slide[3])
                                <video src="{{ $slide[3] }}" poster="{{ $slide[2] }}" muted loop playsinline preload="none"></video>
                            @elseif ($slide[0] === 'coldtech')
                                <picture>
                                    <source media="(max-aspect-ratio: 1/1)" srcset="/projects/coldtech/05-applications.webp">
                                    <img src="{{ $slide[2] }}" alt="" fetchpriority="low">
                                </picture>
                            @else
                                <img src="{{ $slide[2] }}" alt="" fetchpriority="low">
                            @endisset
                        </div>
                    </div>
                @endforeach
            </div>
            <div class="hero-copy">
                <p class="hero-caption"><span class="duo-mark" aria-hidden="true"></span>Diseño web y sistemas <span class="caption-rule"></span> Chile</p>
                <h1>
                    <span class="line">Dos miradas.</span>
                    <span class="line">Una gran <span class="marked">idea.<svg class="ink" aria-hidden="true" viewBox="0 0 320 163" fill="none" preserveAspectRatio="none">
                        <path pathLength="1" d="M241 15C153 -2 8 43 6 110C4 174 207 151 287 87C368 20 246 -15 107 32C79 41 49 56 38 68"/>
                    </svg></span></span>
                </h1>
            </div>
            <div class="hero-foot">
                <a class="explore" href="#trabajo"><span aria-hidden="true"></span>Explorar proyectos</a>
                <div class="filmstrip" role="group" aria-label="Selección de proyectos">
                    <div class="filmstrip-controls">
                        @foreach ($slides as [$slug, $label, $image])
                            <button type="button" aria-label="Mostrar {{ $label }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}"
                                data-url="{{ route('projects.show', $slug) }}" data-title="{{ $label }}">
                                <img src="{{ $image }}" alt="" fetchpriority="low">
                            </button>
                        @endforeach
                    </div>
                    <div class="frame-info" aria-live="polite">
                        <a href="{{ route('projects.show', $slides[0][0]) }}">{{ $slides[0][1] }}</a>
                        <span><span data-frame-number>01</span> / {{ sprintf('%02d', count($slides)) }}</span>
                    </div>
                </div>
            </div>
        </section>

        <section class="studio container reveal" aria-label="El estudio">
            <div class="studio-sign" aria-hidden="true">
                <svg viewBox="0 0 200 170" fill="none" stroke="currentColor" stroke-width="2">
                    @for ($i = 0; $i < 13; $i++)
                        <ellipse cx="100" cy="85" rx="85" ry="32" transform="rotate({{ ($i - 6) * 12 }} 100 85)" />
                    @endfor
                </svg>
            </div>
            <p class="studio-text">Somos Dúo, un estudio independiente en Chile. Diseñamos sitios web y desarrollamos sistemas a medida. También creamos marcas y contamos historias con fotos y video.</p>
        </section>

        <section id="trabajo" class="portfolio container" tabindex="-1">
            <div class="section-head">
                <h2 class="display-title reveal">Proyectos<span>({{ sprintf('%02d', count($projects)) }})</span></h2>
                <div class="view-options" role="group" aria-label="Vista de proyectos" hidden>
                    <button type="button" aria-pressed="true" data-view="grid"><i aria-hidden="true"></i>Galería</button>
                    <button type="button" aria-pressed="false" data-view="index"><i aria-hidden="true"></i>Índice</button>
                </div>
            </div>
            <div class="work-grid">
                @foreach ($projects as $slug => $project)
                    <a href="{{ route('projects.show', $slug) }}" @class([
                        'work-card', 'reveal',
                        'work-lead' => $slug === 'open-lab',
                        'work-web' => isset($project['screens']),
                        'featured' => isset($project['coverPair']),
                    ])>
                        <div class="work-card__media">
                            <div class="work-visual">
                                @if (isset($project['coverPair']))
                                    @foreach ($project['coverPair'] as $image => $alt)
                                        <img src="{{ $image }}" alt="{{ $alt }}" loading="lazy" decoding="async">
                                    @endforeach
                                @elseif (isset($project['video']))
                                    <video src="/projects/portfolio/uriage-preview.mp4" poster="/projects/portfolio/{{ $covers[$slug] }}" muted loop playsinline preload="none" aria-hidden="true"></video>
                                @else
                                    <img src="/projects/portfolio/{{ $covers[$slug] ?? $project['image'] }}" alt="" loading="lazy" decoding="async">
                                @endif
                            </div>
                            @isset($project['screens'])
                                <picture class="work-screen">
                                    @if ($slug === 'open-lab')
                                        <source media="(max-width: 767px)" srcset="/projects/portfolio/galleries/{{ $slug }}/02-movil.webp">
                                    @endif
                                    <img src="/projects/portfolio/galleries/{{ $slug }}/{{ array_key_first($project['screens']) }}" alt="" loading="lazy" decoding="async">
                                </picture>
                            @endisset
                        </div>
                        <h3>{{ $project['title'] }}</h3>
                        <span>{{ $project['category'] }}</span>
                        @isset($project['year'])
                            <time datetime="{{ $project['year'] }}">{{ $project['year'] }}</time>
                        @endisset
                    </a>
                @endforeach
            </div>
        </section>

        <section id="servicios" class="services" tabindex="-1">
            <div class="container service-layout">
                <div class="service-intro">
                    <h2 class="display-title reveal">Servicios</h2>
                    <div class="service-print" aria-hidden="true">
                        @foreach ($services as $service)
                            <svg viewBox="0 0 260 240" fill="none" stroke="currentColor" stroke-width="2" class="{{ $loop->first ? 'is-current' : '' }}">
                                @for ($i = 0; $i < 14; $i++)
                                    @switch($loop->index)
                                        @case(0)
                                            <rect x="{{ 12 + $i * 5 }}" y="{{ 10 + $i * 6 }}" width="170" height="134" rx="2" />
                                            @break
                                        @case(1)
                                            <ellipse cx="130" cy="120" rx="107" ry="47" transform="rotate({{ $i * 12.86 }} 130 120)" />
                                            @break
                                        @case(2)
                                            <path d="M14 {{ 25 + $i * 6 }}C130 {{ 25 + $i * 6 }} 130 {{ 137 + $i * 6 }} 246 {{ 137 + $i * 6 }}" />
                                            @break
                                        @default
                                            <circle cx="{{ 69 + $i * 9 }}" cy="120" r="{{ 48 + 44 * sin($i / 13 * pi()) }}" />
                                    @endswitch
                                @endfor
                            </svg>
                        @endforeach
                    </div>
                </div>
                <div class="service-list">
                    @foreach ($services as [$title, $description, $points])
                        <article class="service-card reveal">
                            <span class="number">0{{ $loop->iteration }}</span>
                            <div>
                                <h3>{{ $title }}</h3>
                                <p>{{ $description }}</p>
                                <p class="disciplines">{{ $points }}</p>
                            </div>
                        </article>
                    @endforeach
                </div>
            </div>
        </section>

        <section id="proceso" class="process container" tabindex="-1">
            <h2 class="display-title reveal">Cómo trabajamos</h2>
            <div class="process-grid">
                @foreach ($steps as [$title, $description])
                    <article class="process-card reveal">
                        <span class="number">0{{ $loop->iteration }}</span>
                        <h3>{{ $title }}</h3>
                        <p>{{ $description }}</p>
                    </article>
                @endforeach
            </div>
        </section>
    </main>

    <footer id="contacto" class="contact" tabindex="-1">
        <div class="container">
            <h2 class="display-title reveal"><a href="mailto:duoestudio.contacto@gmail.com">Hablemos.</a></h2>
            <div class="contact-links">
                <a href="mailto:duoestudio.contacto@gmail.com" class="project-link">duoestudio.contacto@gmail.com</a>
                <a href="https://wa.me/56966372809" target="_blank" rel="noopener" class="project-link">WhatsApp &nbsp; +56 9 6637 2809</a>
            </div>
            <div class="colophon">
                <span>© {{ now()->year }} DUO Estudio</span>
                <a class="nav-link" href="#top">Volver al inicio</a>
            </div>
        </div>
    </footer>
</div>
