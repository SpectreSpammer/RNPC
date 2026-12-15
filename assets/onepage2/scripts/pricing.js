// Book buttons on the pricing cards: scroll to the booking form (it stops
// below the fixed header, see scroll-margin-top on #contact) and, when
// called from a card, pre-select that card's service in the form.
function scrollToContactForm(button) {
    var card = button && button.closest ? button.closest('.price-card') : null;
    if (card) {
        var title = card.querySelector('h3').textContent.trim();
        if (title === 'Home Service') {
            selectOption('bf-visit', 'Home service');
        } else {
            selectOption('bf-service', title);
        }
    }
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
}

function selectOption(selectId, text) {
    var select = document.getElementById(selectId);
    if (!select) {
        return;
    }
    for (var i = 0; i < select.options.length; i++) {
        if (select.options[i].text === text) {
            select.selectedIndex = i;
            return;
        }
    }
}
