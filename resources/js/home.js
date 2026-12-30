import { ease } from './motion';

const clamp = value => Math.max(0, Math.min(1, value));

function initNavigation(header, signal) {
    const toggle = header.querySelector('[data-menu-toggle]');
    const menu = header.querySelector('[data-mobile-menu]');
    const setOpen = open => {
        menu.inert = !open;
        menu.setAttribute('aria-hidden', String(!open));
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
        header.classList.toggle('menu-open', open);
    };

    toggle.addEventListener('click', () => setOpen(menu.inert), { signal });
    document.addEventListener('click', event => {
        if (!menu.inert && !toggle.contains(event.target) && !event.target.closest('[data-motion-toggle]')) setOpen(false);
    }, { signal });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !menu.inert) {
            setOpen(false);
            toggle.focus();
        }
    }, { signal });
    header.addEventListener('focusout', event => {
        if (!header.contains(event.relatedTarget)) setOpen(false);
    }, { signal });
    window.matchMedia('(min-width: 768px)').addEventListener('change', () => setOpen(false), { signal });

    const sections = [...header.querySelectorAll('.desktop-nav a')].map(link => ({
        link, section: document.querySelector(link.hash),
    }));
    let lastY = window.scrollY;
    let activeLink;
    return () => {
        const y = window.scrollY;
        const mid = window.innerHeight * .35;
        const active = sections.find(({ section }) => {
            const bounds = section.getBoundingClientRect();
            return bounds.top <= mid && bounds.bottom > mid;
        })?.link;
        if (active !== activeLink) {
            activeLink?.removeAttribute('aria-current');
            active?.setAttribute('aria-current', 'location');
            activeLink = active;
        }
        header.classList.toggle('is-scrolled', y > 210);
        if (Math.abs(y - lastY) > 8 || y < 80) {
            header.classList.toggle('nav-hidden', y > 120 && y > lastY);
            lastY = y;
        }
    };
}

function initPreview(video, enabled, reduced, signal) {
    if (!video || !window.IntersectionObserver) return () => {};

    let visible = false;
    function sync() {
        if (visible && enabled() && !document.hidden && !reduced.matches) video.play().catch(() => {});
        else video.pause();
    }
    const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
    });
    observer.observe(video);
    signal.addEventListener('abort', () => { observer.disconnect(); video.pause(); }, { once: true });
    document.addEventListener('visibilitychange', sync, { signal });
    reduced.addEventListener('change', sync, { signal });
    return sync;
}

function initFilmstrip(hero, reduced, signal) {
    const strip = hero.querySelector('.hero-photos');
    const title = hero.querySelector('.hero-copy');
    const photos = [...hero.querySelectorAll('.hero-photo')];
    const media = photos.map(photo => photo.querySelector('img, video'));
    const controls = [...hero.querySelectorAll('.filmstrip-controls button')];
    const caption = hero.querySelector('.frame-info a');
    const number = hero.querySelector('[data-frame-number]');
    const video = hero.querySelector('video');
    const syncVideo = initPreview(video, () => video.closest('.hero-photo').classList.contains('is-active'), reduced, signal);
    let current = 0;
    let swipe = null;
    let transition;
    let pointer, frame, lastTime, x = 0, y = 0;
    let lastScroll = -Infinity;

    // Coalesce mouse events and move only the visible image, never its siblings.
    function follow(now) {
        frame = 0;
        const ratio = 1 - Math.exp(-Math.max(0, Math.min(now - lastTime, 50)) / 95);
        lastTime = now;
        const tx = pointer?.x ?? 0;
        const ty = pointer?.y ?? 0;
        x += (tx - x) * ratio;
        y += (ty - y) * ratio;
        media[current].style.translate = x.toFixed(3) + '% ' + y.toFixed(3) + '%';
        if (Math.abs(tx - x) + Math.abs(ty - y) > .005) frame = requestAnimationFrame(follow);
        else if (!pointer) media[current].style.removeProperty('translate');
    }
    function schedulePointer() {
        if (frame || transition || reduced.matches) return;
        lastTime = performance.now();
        frame = requestAnimationFrame(follow);
    }
    function stopMotion() {
        cancelAnimationFrame(frame);
        frame = x = y = 0;
        transition?.cancel();
    }
    function reset() {
        pointer = null;
        stopMotion();
        media[current].style.removeProperty('translate');
    }

    function revealSlide(incoming, outgoing, direction) {
        const timing = { duration: 780, easing: 'cubic-bezier(.28,.08,.22,1)' };
        const animations = [];
        outgoing.classList.add('is-outgoing');
        if (reduced.matches) {
            animations.push(incoming.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 520, easing: ease }));
        } else {
            // Move a fixed overflow window and its contents in opposite directions.
            // The image stays nearly still while the edge travels across the screen.
            animations.push(incoming.animate([
                { transform: `translate3d(${direction * 100}%, 0, 0)` },
                { transform: 'translate3d(0, 0, 0)' },
            ], timing));
            animations.push(incoming.querySelector('.hero-frame').animate([
                { transform: `translate3d(${direction * -95}%, 0, 0) scale(1.05)` },
                { transform: 'translate3d(0, 0, 0) scale(1)' },
            ], timing));
        }
        animations.push(caption.parentElement.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 460, easing: ease }));
        const clear = () => {
            outgoing.classList.remove('is-outgoing');
            outgoing.querySelector('img, video').style.removeProperty('translate');
            transition = null;
        };
        transition = {
            cancel() {
                animations[0].onfinish = null;
                animations.forEach(animation => animation.cancel());
                clear();
            },
        };
        animations[0].onfinish = () => {
            clear();
            if (pointer) schedulePointer();
        };
    }

    function select(index) {
        index = (index + photos.length) % photos.length;
        if (index === current) return;
        const incoming = photos[index];
        const outgoing = photos[current];
        const selected = controls[index];
        stopMotion();
        strip.classList.add('has-changed');
        outgoing.classList.remove('is-active');
        controls[current].setAttribute('aria-pressed', 'false');
        incoming.classList.add('is-active');
        syncVideo();
        selected.setAttribute('aria-pressed', 'true');
        caption.href = selected.dataset.url;
        caption.textContent = selected.dataset.title;
        number.textContent = String(index + 1).padStart(2, '0');
        if (incoming.animate) revealSlide(incoming, outgoing, index > current ? 1 : -1);
        current = index;
    }

    controls.forEach((button, index) => {
        button.addEventListener('click', () => select(index), { signal });
        button.addEventListener('keydown', event => {
            if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
            event.preventDefault();
            select(index + (event.key === 'ArrowLeft' ? -1 : 1));
            controls[current].focus({ preventScroll: true });
        }, { signal });
    });
    hero.addEventListener('pointerdown', event => {
        if (event.pointerType === 'touch' && event.isPrimary) swipe = event;
    }, { signal });
    hero.addEventListener('pointercancel', () => { swipe = null; }, { signal });
    hero.addEventListener('pointerup', event => {
        if (event.pointerId !== swipe?.pointerId) return;
        const dx = event.clientX - swipe.clientX;
        const dy = event.clientY - swipe.clientY;
        swipe = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) select(current + (dx < 0 ? 1 : -1));
    }, { signal });

    hero.addEventListener('pointermove', event => {
        if (reduced.matches || event.pointerType !== 'mouse' || performance.now() - lastScroll < 100) return;
        pointer = {
            x: (event.clientX / window.innerWidth - .5) * -1.6,
            y: ((event.clientY + window.scrollY) / hero.clientHeight - .5) * -2.3,
        };
        schedulePointer();
    }, { signal });
    hero.addEventListener('pointerleave', () => {
        pointer = null;
        if (performance.now() - lastScroll >= 100) schedulePointer();
    }, { signal });
    window.addEventListener('scroll', () => {
        lastScroll = performance.now();
        pointer = null;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
    }, { signal, passive: true });
    reduced.addEventListener('change', reset, { signal });
    signal.addEventListener('abort', reset, { once: true });

    let offscreen = false, previous, width;
    return function paintHero(rect) {
        // Release large surfaces after the hero leaves, ahead of the gallery.
        const outside = rect.bottom < -80;
        if (outside !== offscreen) {
            offscreen = outside;
            hero.classList.toggle('is-offscreen', outside);
            if (outside) {
                strip.classList.add('has-changed');
                reset();
            }
            previous = undefined;
        }
        if (offscreen) return;
        const leaving = reduced.matches ? 0 : clamp(-rect.top / rect.height);
        if (leaving === previous && width === rect.width) return;
        previous = leaving;
        width = rect.width;
        strip.style.transform = `translate3d(0, ${leaving * 26}%, 0)`;
        hero.style.setProperty('--inset', (clamp(leaving * 2) * (width < 768 ? 2.3 : 4)) + 'vw');
        title.style.transform = `translate3d(0, ${-leaving * 22}vh, 0)`;
        title.style.opacity = 1 - clamp(leaving * 2.2);
    };
}

function initArchive(grid, reduced, signal) {
    const options = document.querySelector('.view-options');
    options.hidden = false;
    const buttons = [...options.querySelectorAll('button')];
    const syncVideo = initPreview(grid.querySelector('video'), () => !grid.classList.contains('is-index'), reduced, signal);
    buttons.forEach(button => button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        const update = () => {
            grid.classList.toggle('is-index', button.dataset.view === 'index');
            buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
            syncVideo();
        };
        if (document.startViewTransition) {
            document.startViewTransition(update);
        } else {
            update();
            grid.animate?.([{ opacity: .15 }, { opacity: 1 }], { duration: 760, easing: ease });
        }
    }, { signal }));
}

function initCursor(grid, reduced, signal) {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const label = document.createElement('div');
    label.className = 'pointer-label';
    label.setAttribute('aria-hidden', 'true');
    label.textContent = 'Ver proyecto';
    document.body.append(label);

    let frame, x, y, targetX, targetY, time;
    const follow = now => {
        frame = 0;
        const ratio = 1 - Math.exp(-Math.min(now - time, 48) / 72);
        time = now;
        x += (targetX - x) * ratio;
        y += (targetY - y) * ratio;
        label.style.translate = x + 'px ' + y + 'px';
        if (Math.abs(targetX - x) + Math.abs(targetY - y) > .2) frame = requestAnimationFrame(follow);
    };
    function hide() {
        label.classList.remove('is-active');
        cancelAnimationFrame(frame);
        frame = 0;
    }
    grid.addEventListener('pointermove', event => {
        if (!fine.matches || reduced.matches || grid.classList.contains('is-index') || !event.target.closest('.work-card__media')) {
            hide();
            return;
        }
        targetX = event.clientX;
        targetY = event.clientY;
        if (!label.classList.contains('is-active')) {
            x = targetX;
            y = targetY;
            time = performance.now();
            label.style.translate = x + 'px ' + y + 'px';
            label.classList.add('is-active');
        }
        if (!frame) frame = requestAnimationFrame(follow);
    }, { signal });
    grid.addEventListener('pointerleave', hide, { signal });
    grid.addEventListener('click', hide, { signal });
    reduced.addEventListener('change', hide, { signal });
    window.addEventListener('scroll', hide, { signal, passive: true });
    signal.addEventListener('abort', () => { hide(); label.remove(); }, { once: true });
}

// Clip and transform only the artwork. The surrounding boxes never change height.
function scrollArtwork(hero, grid, paintHero, signal) {
    const statement = document.querySelector('.studio-text');
    const words = statement.textContent.trim().split(/\s+/).map(word => {
        const span = document.createElement('span');
        span.textContent = word;
        return span;
    });
    statement.replaceChildren(...words.flatMap((word, i) => i ? [' ', word] : [word]));
    const petals = document.querySelectorAll('.studio-sign ellipse');
    const covers = [...grid.querySelectorAll('.work-visual')];
    const services = [...document.querySelectorAll('.service-card')];
    const prints = document.querySelectorAll('.service-print svg');
    const contact = document.querySelector('.contact .display-title');
    let selected = 0;

    function showPrint(index) {
        if (index === selected) return;
        prints[selected].classList.remove('is-current');
        prints[index].classList.add('is-current');
        selected = index;
    }
    services.forEach((service, index) => {
        service.addEventListener('pointerenter', event => {
            if (event.pointerType === 'mouse') showPrint(index);
        }, { signal });
    });

    let lastSpin, lastWord;
    return function paint(reduced) {
        const vh = window.innerHeight;
        const heroRect = hero.getBoundingClientRect();
        const textRect = statement.getBoundingClientRect();
        const contactTop = contact.parentElement.getBoundingClientRect().top;
        const contactHeight = contact.offsetHeight;
        const serviceRects = services.map(service => service.getBoundingClientRect());
        const frames = covers.map(cover => cover.parentElement.getBoundingClientRect());

        paintHero(heroRect);

        const read = clamp((vh * .92 - textRect.top) / (vh * .46 + textRect.height * .22));
        const count = Math.ceil(read * words.length);
        if (count !== lastWord) {
            words.forEach((word, i) => word.classList.toggle('pending', i >= count));
            lastWord = count;
        }
        const spin = reduced ? 1 : clamp((vh - textRect.top) / (vh + textRect.height));
        if (spin !== lastSpin) {
            petals.forEach((ellipse, i) => {
                ellipse.setAttribute('transform', 'rotate(' + ((i - 6) * (3 + spin * 21) + spin * 90) + ' 100 85)');
            });
            lastSpin = spin;
        }

        const isIndex = grid.classList.contains('is-index');
        frames.forEach(({ top, bottom, height }, i) => {
            if (bottom < -100 || top > vh + 100) return;
            const progress = reduced || isIndex ? .5 : clamp((vh - top) / (height + vh));
            const delta = progress - .5;
            covers[i].style.setProperty('--drift', (delta * 15) + '%');
            covers[i].style.setProperty('--zoom', 1 + Math.abs(delta) * .35);
        });

        const focusLine = vh * .47;
        const active = serviceRects.findIndex(rect => rect.top <= focusLine && rect.bottom > focusLine);
        if (active >= 0) showPrint(active);
        const enter = reduced ? 1 : clamp((vh - contactTop) / Math.min(vh * .52, contactHeight * 1.25));
        contact.style.transform = 'translateY(' + (1 - enter) * 32 + '%) scale(' + (.78 + enter * .22) + ')';
        contact.style.clipPath = 'inset(0 0 ' + (1 - enter) * 100 + '% 0)';
    };
}

export function initHome(hero, reduced, signal) {
    const grid = document.querySelector('.work-grid');
    const navigation = initNavigation(document.querySelector('.site-header'), signal);
    const paintHero = initFilmstrip(hero, reduced, signal);
    initArchive(grid, reduced, signal);
    initCursor(grid, reduced, signal);
    const paint = scrollArtwork(hero, grid, paintHero, signal);
    // Sample the actual scroll position once per frame, without adding a second lag.
    let frame = 0;
    function update() {
        frame = 0;
        navigation();
        paint(reduced.matches);
    }
    function schedule() {
        if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener('scroll', schedule, { signal, passive: true });
    window.addEventListener('resize', schedule, { signal });
    window.addEventListener('pageshow', schedule, { signal });
    reduced.addEventListener('change', schedule, { signal });
    const sizes = new ResizeObserver(schedule);
    sizes.observe(grid);
    sizes.observe(hero);
    signal.addEventListener('abort', () => { cancelAnimationFrame(frame); sizes.disconnect(); }, { once: true });
    update();
}
