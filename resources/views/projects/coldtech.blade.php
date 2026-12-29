@php
    $project = config('portfolio.projects.coldtech');
    $captions = [
        '01-brand-system.webp' => 'Sistema de identidad y manual de marca Coldtech',
        '03-evolution.webp' => 'Evolución de la marca Coldtech de 2005 a 2024',
        '07-logo.webp' => 'Logotipo e isotipo renovado de Coldtech',
        '04-exploration.webp' => 'Exploración conceptual del isotipo Coldtech',
        '02-fleet.webp' => 'Aplicación de la identidad Coldtech en vehículos de servicio',
        '05-applications.webp' => 'Aplicaciones corporativas y uniformes Coldtech',
        '06-digital.webp' => 'Aplicación de marca Coldtech en sitio web y LinkedIn',
    ];
@endphp

@include('projects.show', [
    'slug' => 'coldtech',
    'gallery' => array_keys($captions),
    'directory' => '/projects/coldtech',
    'pageTitle' => 'Coldtech — Caso de estudio | DUO Estudio',
    'statement' => 'Una identidad renovada para más de 30 años de experiencia.',
])
