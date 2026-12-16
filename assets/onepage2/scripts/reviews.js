// Reviews: show the first 6 cards, "Show more" reveals the rest.
// Without JavaScript all 12 stay visible and the button stays hidden.
(function () {
    'use strict';
    var LIMIT = 6,
        cards = document.querySelectorAll('.review-card'),
        button = document.getElementById('review-more');
    if (!button || cards.length <= LIMIT) {
        return;
    }
    for (var i = LIMIT; i < cards.length; i++) {
        cards[i].hidden = true;
    }
    button.hidden = false;
    button.addEventListener('click', function () {
        for (var j = LIMIT; j < cards.length; j++) {
            cards[j].hidden = false;
        }
        button.hidden = true;
        // keep keyboard users in place: move focus to the first new review
        cards[LIMIT].setAttribute('tabindex', '-1');
        cards[LIMIT].focus({ preventScroll: true });
    });
})();
