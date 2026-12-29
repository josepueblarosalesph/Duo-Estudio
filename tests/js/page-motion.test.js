import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const source = ['motion', 'app'].map(file => readFileSync(new URL(`../../resources/js/${file}.js`, import.meta.url), 'utf8'))
    .join('\n').replace(/^import .*;$/gm, '').replace(/^export /gm, '');

function page({ reduced = false, readyState = 'complete', choice } = {}) {
    const events = new Map();
    const observers = [];
    const animations = [];
    const initializations = [];
    const scrolls = [];
    const storage = new Map();

    const makeElement = (selector = '') => {
        const classes = new Set();
        return {
            classList: { add: name => classes.add(name), remove: name => classes.delete(name), contains: name => classes.has(name) },
            matches: query => query === selector,
            querySelector: () => null,
            animate(keyframes, options) {
                const animation = { keyframes, options, cancelled: false, cancel() { this.cancelled = true; } };
                animations.push(animation);
                return animation;
            },
        };
    };
    const media = makeElement('.work-card__media');
    const card = makeElement('.work-card');
    card.querySelector = selector => selector === '.work-card__media' ? media : null;
    card.parentElement = { children: [card] };
    const root = makeElement('.site-shell');
    const button = Object.assign(new EventTarget(), {
        setAttribute(name, value) { this[name] = value; },
    });
    const preference = Object.assign(new EventTarget(), { matches: reduced });
    class IntersectionObserver {
        constructor(callback) { this.callback = callback; this.targets = []; observers.push(this); }
        observe(element) { this.targets.push(element); }
        disconnect() { this.disconnected = true; }
    }
    class Lenis {
        constructor(options) { this.options = options; scrolls.push(this); }
        reset() { this.stopped = true; }
        destroy() { this.destroyed = true; }
    }

    const document = {
        readyState,
        documentElement: { dataset: { motionChoice: choice } },
        querySelector: selector => ['.site-shell, .project-page', '[data-hero]'].includes(selector) ? root : null,
        querySelectorAll(selector) {
            if (selector === '.reveal') return [card];
            if (selector === '[data-motion-toggle]') return [button];
            return [];
        },
        addEventListener(name, callback, options) { events.set(options?.capture ? 'capture:' + name : name, callback); },
    };
    const window = { IntersectionObserver, matchMedia: () => preference, addEventListener() {} };
    vm.runInNewContext(source, {
        document, window, Element: { prototype: { animate() {} } }, IntersectionObserver,
        Lenis, AbortController, EventTarget, Event, sessionStorage: { setItem: (k, v) => storage.set(k, v) },
        initProjectGallery() {}, initHome(hero, reduced, signal) { initializations.push(signal); },
    });
    const intersect = (ratio, top = 600) => observers[0].callback([{
        target: card, isIntersecting: ratio > 0, intersectionRatio: ratio, boundingClientRect: { top },
    }]);
    return { events, observers, animations, initializations, card, intersect, button, preference, scrolls, storage };
}

test('starts a gradual reveal when enough of the card is on screen', () => {
    const state = page();
    assert.ok(state.observers[0].targets.includes(state.card));
    state.intersect(.01);
    assert.equal(state.animations.length, 0);
    state.intersect(.15);
    assert.equal(state.animations.length, 2);
    assert.ok(state.animations.every(animation => animation.options.duration >= 1200));
    assert.ok(state.animations[1].keyframes[0].clipPath);
    assert.equal(state.card.classList.contains('is-waiting'), false);
});

test('cards replay after leaving below the viewport, never while reading back up', () => {
    const state = page();
    state.intersect(.5);
    state.intersect(0, -600);
    state.intersect(.5);
    assert.equal(state.animations.length, 2);
    state.intersect(0, 950);
    assert.equal(state.card.classList.contains('is-waiting'), true);
    state.intersect(.5);
    assert.equal(state.animations.length, 4);
});

test('Livewire does not cancel or restart animations on the same page', () => {
    const state = page();
    state.intersect(.5);
    state.events.get('livewire:navigated')();
    assert.equal(state.initializations.length, 1);
    assert.equal(state.initializations[0].aborted, false);
    assert.ok(state.animations.every(animation => !animation.cancelled));
});

test('waits for DOMContentLoaded when needed', () => {
    const state = page({ readyState: 'loading' });
    assert.equal(state.observers.length, 0);
    state.events.get('DOMContentLoaded')();
    assert.ok(state.observers[0].targets.includes(state.card));
});

test('reduced motion uses opacity only and leaves scrolling native', () => {
    const state = page({ reduced: true });
    state.intersect(.5);
    assert.equal(state.scrolls.length, 0);
    assert.equal(state.animations.length, 1);
    assert.ok(state.animations[0].options.duration >= 700);
    assert.ok(state.animations[0].keyframes.every(frame => Object.keys(frame).join() === 'opacity'));
    assert.equal(state.animations[0].keyframes[1].opacity, 1);
});

test('the switch overrides the system preference for the tab and releases the wheel when off', () => {
    const state = page({ reduced: true });
    state.button.dispatchEvent(new Event('click'));
    assert.equal(state.storage.get('duo.motion'), 'full');
    assert.equal(state.button['aria-checked'], 'true');
    assert.equal(state.scrolls.length, 1);
    assert.equal(state.scrolls[0].options.respectReducedMotion, false);
    state.intersect(.5);
    assert.equal(state.animations.length, 2);
    state.button.dispatchEvent(new Event('click'));
    assert.equal(state.storage.get('duo.motion'), 'reduced');
    assert.equal(state.button['aria-checked'], 'false');
    assert.ok(state.scrolls[0].destroyed);
    assert.ok(state.animations.every(animation => animation.cancelled));
});

test('system changes apply until a visitor has made an explicit choice', () => {
    const state = page();
    state.preference.matches = true;
    state.preference.dispatchEvent(new Event('change'));
    assert.ok(state.scrolls[0].destroyed);
    const choice = page({ reduced: true, choice: 'full' });
    assert.equal(choice.button['aria-checked'], 'true');
    assert.equal(choice.scrolls.length, 1);
});

test('anchor clicks interrupt a pending wheel animation', () => {
    const state = page();
    state.scrolls[0].isScrolling = 'smooth';
    state.events.get('capture:click')();
    assert.ok(state.scrolls[0].stopped);
});
