// Reviews: show the first 6 cards, "Show more" reveals the rest and
// "Show less" hides them again. Without JavaScript all 12 stay visible
// and both buttons stay hidden.
(function () {
    'use strict';
    var LIMIT = 6,
        cards = document.querySelectorAll('.review-card'),
        more = document.getElementById('review-more'),
        less = document.getElementById('review-less'),
        section = document.getElementById('client');
    if (!more || !less || cards.length <= LIMIT) {
        return;
    }

    function setExpanded(expanded) {
        for (var i = LIMIT; i < cards.length; i++) {
            cards[i].hidden = !expanded;
        }
        more.hidden = expanded;
        less.hidden = !expanded;
    }

    setExpanded(false);

    more.addEventListener('click', function () {
        setExpanded(true);
        // keep keyboard users in place: move focus to the first new review
        cards[LIMIT].setAttribute('tabindex', '-1');
        cards[LIMIT].focus({ preventScroll: true });
    });

    less.addEventListener('click', function () {
        setExpanded(false);
        // back to the top of the section; keyboard users continue from there
        section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
        section.scrollIntoView({ behavior: 'smooth' });
    });
})();
