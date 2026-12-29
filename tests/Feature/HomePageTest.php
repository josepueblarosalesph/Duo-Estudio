<?php

namespace Tests\Feature;

use App\Livewire\HomePage;
use Livewire\Livewire;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    public function test_open_lab_and_coldtech_lead_the_mixed_portfolio(): void
    {
        $this->get('/')->assertOk()->assertSeeInOrder([
            '<h3>Open Lab</h3>',
            '<h3>Coldtech</h3>',
            '<h3>AD50</h3>',
            '<h3>Kérastase · Gloss Absolu</h3>',
            '<h3>Uriage · Evento Zapallar</h3>',
            '<h3>AD Consulting</h3>',
            '<h3>WLStudio · Woman Secret</h3>',
            '<h3>Ashtanga Yoga Limache</h3>',
            '<h3>Kérastase · Evento Final 2025</h3>',
            '<h3>Cristóbal Briceño · Tren a Limache</h3>',
            '<h3>Pacific Queens</h3>',
            '<h3>WLStudio · Las Majadas</h3>',
        ], false);
    }

    public function test_coldtech_is_part_of_the_same_project_navigation(): void
    {
        $this->get('/proyectos/open-lab')->assertOk()->assertSee('href="'.route('projects.coldtech').'"', false);
        $this->get('/proyectos/coldtech')->assertOk()
            ->assertSee('/projects/coldtech/02-fleet.webp')
            ->assertSee('href="'.route('projects.show', 'ad50').'"', false);
    }

    public function test_new_projects_show_their_screens_and_only_public_site_links(): void
    {
        foreach ([
            'open-lab' => null,
            'ad50' => 'https://ad50.adconsulting.cl/',
            'ad-consulting' => 'https://www.adconsulting.cl/',
        ] as $slug => $website) {
            $response = $this->get("/proyectos/{$slug}")->assertOk();
            $project = config("portfolio.projects.{$slug}");
            $response->assertSee($project['title']);
            $this->assertSame($website, $project['website'] ?? null);
            $this->assertNotEmpty($project['screens']);
            foreach ($project['screens'] as $file => $caption) {
                $response->assertSee("/projects/portfolio/galleries/{$slug}/{$file}")->assertSee($caption);
            }
            if ($website) {
                $response->assertSee('href="'.$website.'"', false);
            } else {
                $response->assertDontSee('Visitar sitio');
            }
        }
    }

    public function test_mobile_menu_can_be_opened_and_closed(): void
    {
        Livewire::test(HomePage::class)
            ->assertSet('menuOpen', false)
            ->call('toggleMenu')
            ->assertSet('menuOpen', true)
            ->assertSee('Navegación móvil')
            ->call('closeMenu')
            ->assertSet('menuOpen', false);
    }
}
