import Lenis from 'lenis';

export const ease = 'cubic-bezier(.4, 0, .22, 1)';

export function initMotion(signal) {
    const root = document.documentElement;
    const system = window.matchMedia('(prefers-reduced-motion: reduce)');
    const buttons = document.querySelectorAll('[data-motion-toggle]');
    const reduced = new EventTarget();
    let scroller;

    function apply() {
        const mode = root.dataset.motionChoice || (system.matches ? 'reduced' : 'full');
        if (reduced.matches === (mode === 'reduced')) return;
        root.dataset.motion = mode;
        reduced.matches = mode === 'reduced';
        buttons.forEach(button => {
            button.hidden = false;
            button.setAttribute('aria-checked', String(!reduced.matches));
            button.title = reduced.matches ? 'Activar movimiento completo' : 'Reducir movimiento';
        });

        scroller?.destroy();
        scroller = null;
        if (!reduced.matches) {
            scroller = new Lenis({
                autoRaf: true,
                lerp: .09,
                // The switch has already resolved the OS setting and any explicit choice.
                respectReducedMotion: false,
                prevent: node => node.tagName === 'DIALOG',
                virtualScroll: ({ event }) => !event.metaKey && !event.shiftKey && !event.defaultPrevented,
            });
        }
        reduced.dispatchEvent(new Event('change'));
    }

    buttons.forEach(button => button.addEventListener('click', () => {
        const choice = reduced.matches ? 'full' : 'reduced';
        root.dataset.motionChoice = choice;
        try { sessionStorage.setItem('duo.motion', choice); } catch {}
        apply();
    }, { signal }));
    // Yield any unfinished wheel inertia to links, the scrollbar and keyboard.
    const interrupt = () => {
        if (scroller?.isScrolling === 'smooth') scroller.reset();
    };
    window.addEventListener('pointerdown', interrupt, { signal, passive: true });
    document.addEventListener('keydown', interrupt, { signal });
    document.addEventListener('click', interrupt, { signal, capture: true });
    document.addEventListener('click', event => {
        if (!scroller || event.defaultPrevented || event.button !== 0 ||
            event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        const link = event.target.closest('a[href^="#"]');
        const target = link?.hash && document.getElementById(link.hash.slice(1));
        if (!target) return;

        event.preventDefault();
        scroller.reset();
        if (location.hash !== link.hash) history.pushState(history.state, '', link.hash);
        scroller.scrollTo(target, {
            duration: 1.2,
            easing: t => t * t * (3 - 2 * t),
            onComplete: () => target.focus({ preventScroll: true }),
        });
    }, { signal });
    window.addEventListener('pageshow', event => {
        if (!event.persisted) return;
        // Back/forward cache may restore a page with the previous tab preference.
        try {
            const choice = sessionStorage.getItem('duo.motion');
            if (choice) root.dataset.motionChoice = choice;
        } catch {}
        apply();
    }, { signal });
    system.addEventListener('change', apply, { signal });
    signal.addEventListener('abort', () => scroller?.destroy(), { once: true });
    apply();

    return reduced;
}
