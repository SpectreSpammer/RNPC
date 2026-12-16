// Fade each section in as it is scrolled into view, from Core Values down.
// The stylesheet alone hides nothing: this script adds the faded state, so
// without JavaScript, in an old browser or with "reduce motion" switched on
// everything simply shows.
(function () {
    'use strict';
    var IDS = ['values', 'team', 'client', 'portfolio', 'pricing', 'contact', 'location'];

    if (!('IntersectionObserver' in window) || !window.matchMedia ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    // a section starts to show once its content is 10% up from the bottom
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
                return;
            }
            var block = entry.target;
            observer.unobserve(block); // once per section
            block.classList.add('rn-fade-in');
            // afterwards leave no opacity or transform behind
            setTimeout(function () {
                block.classList.remove('rn-fade', 'rn-fade-in');
            }, 600);
        });
    }, { rootMargin: '0px 0px -10% 0px' });

    IDS.forEach(function (id) {
        var section = document.getElementById(id),
            block = section && section.querySelector('.container');
        // content already on screen is left alone, so it does not blink
        if (!block || block.getBoundingClientRect().top < window.innerHeight * 0.9) {
            return;
        }
        observer.observe(block);
        block.classList.add('rn-fade');
    });
})();
