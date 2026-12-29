import './bootstrap';
import { initProjectGallery } from './gallery';
import { initHome } from './home';
import { ease, initMotion } from './motion';

function reveal(reduced, signal) {
    if (!Element.prototype.animate || !('IntersectionObserver' in window)) return;

    const elements = [...document.querySelectorAll('.reveal')];
    const playing = new Map();
    function stop(element) {
        playing.get(element)?.forEach(animation => animation.cancel());
        playing.delete(element);
    }
    function show(element, instant = false) {
        if (!element.classList.contains('is-waiting')) return;
        element.classList.remove('is-waiting');
        if (instant) return;

        const media = element.querySelector('.work-card__media');
        const index = [...element.parentElement.children].indexOf(element);
        const paired = element.matches('.featured');
        const delay = element.matches('.process-card') ? index * 85 : media && !paired ? (index % 2) * 135 : 0;
        const animate = (target, frames, duration) => target.animate(frames, {
            duration, delay, easing: ease, fill: 'backwards',
        });
        const fadeOnly = reduced.matches || element.matches('.contact .display-title, .is-index .work-card');
        const entry = fadeOnly
            ? animate(element, [{ opacity: .12 }, { opacity: 1 }], 950)
            : animate(element, [{ opacity: 0, translate: '0 3rem' }, { opacity: 1, translate: '0 0' }], 1200);
        const animations = [entry];
        if (media && !fadeOnly) {
            animations.push(animate(media, [
                { clipPath: paired ? 'inset(0% 47% 0% 47%)' : 'inset(0% 7% 87% 7%)' },
                { clipPath: 'inset(0% 0% 0% 0%)' },
            ], 1400));
        }
        playing.set(element, animations);
        animations.at(-1).onfinish = () => playing.delete(element);
    }

    // Wait until a meaningful slice is visible. Rearm only below the viewport
    // so scrolling back up never blanks the content the visitor just read.
    const threshold = .1;
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            const element = entry.target;
            if (entry.intersectionRatio >= threshold || entry.boundingClientRect.top < 0) {
                show(element, !entry.isIntersecting);
            } else if (!entry.isIntersecting && !element.matches(':focus-within')) {
                stop(element);
                element.classList.add('is-waiting');
            }
        }
    }, { threshold: [0, threshold] });

    for (const element of elements) {
        element.classList.add('is-waiting');
        observer.observe(element);
    }
    document.addEventListener('focusin', event => {
        const target = event.target.closest('.reveal');
        if (!target) return;
        stop(target);
        show(target, true);
    }, { signal });
    reduced.addEventListener('change', () => playing.forEach((_, element) => stop(element)), { signal });
    signal.addEventListener('abort', () => {
        observer.disconnect();
        playing.forEach((_, element) => stop(element));
        elements.forEach(element => element.classList.remove('is-waiting'));
    }, { once: true });
}

let currentPage;
let controller;
function initPage() {
    const page = document.querySelector('.site-shell, .project-page') || document.body;
    if (page === currentPage) return;
    controller?.abort();
    controller = new AbortController();
    currentPage = page;
    const { signal } = controller;
    const reduced = initMotion(signal);
    reveal(reduced, signal);
    initProjectGallery(reduced);
    const hero = document.querySelector('[data-hero]');
    if (hero) initHome(hero, reduced, signal);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initPage, { once: true });
else initPage();
document.addEventListener('livewire:navigated', initPage);
