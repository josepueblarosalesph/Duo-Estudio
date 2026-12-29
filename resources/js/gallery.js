const easing = 'cubic-bezier(.4, 0, .22, 1)';

export function initProjectGallery(reduced) {
    const dialog = document.querySelector('[data-gallery-lightbox]');
    if (!dialog?.showModal || dialog.dataset.ready) return;

    const items = [...document.querySelectorAll('[data-gallery-item]')];
    const stage = dialog.querySelector('[data-gallery-stage]');
    const counter = dialog.querySelector('[data-gallery-counter]');
    let current = 0;
    let request = 0;
    let trigger;
    let swipe;

    dialog.dataset.ready = 'true';

    async function display(index, direction = 0) {
        current = (index + items.length) % items.length;
        const version = ++request;
        const item = items[current];
        const image = new Image();
        image.alt = item.querySelector('img').alt;
        image.draggable = false;
        image.src = item.href;
        if (counter) counter.textContent = `${current + 1} / ${items.length}`;

        // Keep the last photo visible until the new frame is ready, even on fast swipes.
        try {
            await image.decode();
        } catch {
            if (version === request) stage.textContent = 'No se pudo cargar la imagen.';
            return;
        }
        if (version !== request) return;

        const previous = stage.querySelector('img:last-child');
        stage.replaceChildren(image);
        if (!image.animate) return;

        const duration = reduced.matches ? 420 : (direction ? 560 : 680);
        if (previous) {
            stage.prepend(previous);
            previous.setAttribute('aria-hidden', 'true');
            previous.animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing })
                .onfinish = () => previous.remove();
        }

        const start = { opacity: 0 };
        const end = { opacity: 1 };
        if (!reduced.matches) {
            if (direction) {
                start.transform = `translateX(${direction * 6}%) scale(.985)`;
            } else {
                const from = item.getBoundingClientRect();
                const to = image.getBoundingClientRect();
                const offsetX = from.left + (from.width - to.width) / 2 - to.left;
                const offsetY = from.top + (from.height - to.height) / 2 - to.top;
                start.transform = `translate(${offsetX}px, ${offsetY}px) scale(${from.width / to.width})`;
            }
            end.transform = 'none';
        }
        image.animate([start, end], { duration, easing });
    }

    function move(direction) {
        if (items.length > 1 && !dialog.classList.contains('is-closing')) {
            display(current + direction, direction);
        }
    }

    async function close() {
        if (dialog.classList.contains('is-closing')) return;
        request++;
        dialog.classList.add('is-closing');
        if (dialog.getAnimations) {
            await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
        }
        dialog.close();
        dialog.classList.remove('is-closing');
        stage.replaceChildren();
        trigger?.focus({ preventScroll: true });
    }

    items.forEach((item, index) => {
        item.addEventListener('click', event => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            trigger = item;
            dialog.showModal();
            display(index);
        });
    });

    dialog.querySelector('[data-gallery-prev]')?.addEventListener('click', () => move(-1));
    dialog.querySelector('[data-gallery-next]')?.addEventListener('click', () => move(1));
    dialog.querySelector('[data-gallery-close]').addEventListener('click', close);
    dialog.addEventListener('cancel', event => {
        event.preventDefault();
        close();
    });
    dialog.addEventListener('keydown', event => {
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
    });
    stage.addEventListener('click', event => {
        if (event.target === stage) close();
    });
    stage.addEventListener('pointerdown', event => {
        swipe = event.isPrimary && event.pointerType === 'touch' ? event : null;
    });
    stage.addEventListener('pointercancel', () => { swipe = null; });
    stage.addEventListener('pointerup', event => {
        if (!swipe || swipe.pointerId !== event.pointerId) return;
        const dx = event.clientX - swipe.clientX;
        const dy = event.clientY - swipe.clientY;
        swipe = null;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
    });
}
