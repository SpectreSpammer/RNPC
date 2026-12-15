// Hero image carousel: only the photos slide; the headline and buttons stay put.
// - changes every 5 seconds, with dots
// - swipe left/right on touch screens
// - pauses while the mouse is over it, while a dot has keyboard focus,
//   and while the browser tab is hidden
// - no auto-slide (and no slide animation) when "reduce motion" is on
(function () {
    var carousel = document.querySelector('.hero-carousel');
    if (!carousel) return;

    var track = carousel.querySelector('.hero-track');
    var slides = carousel.querySelectorAll('.hero-slide');
    var dots = carousel.querySelectorAll('.hero-dot');
    var count = slides.length;
    var current = 0;
    var timer = null;
    var hovering = false;
    var focused = false;
    var INTERVAL = 5000;

    var motionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
    function reducedMotion() {
        return !!(motionQuery && motionQuery.matches);
    }

    function show(index) {
        current = (index + count) % count;
        track.style.transform = 'translateX(' + (-100 * current) + '%)';
        for (var i = 0; i < count; i++) {
            var active = i === current;
            slides[i].setAttribute('aria-hidden', active ? 'false' : 'true');
            if (dots[i]) {
                dots[i].classList.toggle('is-active', active);
                dots[i].setAttribute('aria-current', active ? 'true' : 'false');
            }
        }
    }

    function stop() {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    }

    function start() {
        stop();
        if (count < 2 || reducedMotion() || hovering || focused || document.hidden) return;
        timer = setInterval(function () { show(current + 1); }, INTERVAL);
    }

    // dots
    Array.prototype.forEach.call(dots, function (dot, i) {
        dot.addEventListener('click', function () {
            show(i);
            start(); // restart the 5 seconds after a manual change
        });
        dot.addEventListener('focus', function () {
            // pause for keyboard users only; a mouse click also focuses the dot
            var keyboard = true;
            try { keyboard = dot.matches(':focus-visible'); } catch (err) { /* old browser */ }
            if (keyboard) { focused = true; stop(); }
        });
        dot.addEventListener('blur', function () { focused = false; start(); });
    });

    // pause on hover
    carousel.addEventListener('mouseenter', function () { hovering = true; stop(); });
    carousel.addEventListener('mouseleave', function () { hovering = false; start(); });

    // swipe on touch screens (vertical scrolling still works: see touch-action in CSS)
    var startX = 0, startY = 0, tracking = false;
    track.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) return;
        tracking = true;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        stop();
    }, { passive: true });
    track.addEventListener('touchend', function (e) {
        if (!tracking) return;
        tracking = false;
        var dx = e.changedTouches[0].clientX - startX;
        var dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            show(dx < 0 ? current + 1 : current - 1);
        }
        start();
    }, { passive: true });
    track.addEventListener('touchcancel', function () { tracking = false; start(); }, { passive: true });

    // don't keep sliding in a background tab
    document.addEventListener('visibilitychange', start);

    // react if the visitor turns reduce motion on or off while the page is open
    if (motionQuery) {
        if (motionQuery.addEventListener) motionQuery.addEventListener('change', start);
        else if (motionQuery.addListener) motionQuery.addListener(start);
    }

    show(0);
    start();
})();
