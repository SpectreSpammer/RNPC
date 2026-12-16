(function($, window, document, undefined) {
    'use strict';

    var gridContainer = $('#grid-container'),
        filtersContainer = $('#filters-container'),
        moreButton = $('#pf-more'),
        lessButton = $('#pf-less'),
        section = document.getElementById('portfolio'),
        wrap, filtersCallback;


    /*********************************
        show 8 photos, then "Show more" / "Show less"
     *********************************/
    // Before each filter the first 8 photos of that category get the
    // class pf-top and the grid shows only those. "Show more" then shows
    // the whole category and "Show less" goes back to 8. Only one of the
    // two buttons shows. Choosing another filter starts again at 8.
    var PF_LIMIT = 8,
        currentFilter = '*';

    function markTop(filter) {
        var items = gridContainer.find('.cbp-item').removeClass('pf-top');
        if (filter !== '*') {
            items = items.filter(filter);
        }
        items.slice(0, PF_LIMIT).addClass('pf-top');
        moreButton.prop('hidden', items.length <= PF_LIMIT);
        lessButton.prop('hidden', true);
        return filter === '*' ? '.pf-top' : filter + '.pf-top';
    }

    var firstFilter = markTop(currentFilter);


    /*********************************
        init cubeportfolio
     *********************************/
    gridContainer.cubeportfolio({
        layoutMode: 'grid',
        rewindNav: true,
        scrollByPage: false,
        defaultFilter: firstFilter,
        animationType: 'scaleSides',
        gapHorizontal: 20,
        gapVertical: 20,
        gridAdjustment: 'responsive',
        mediaQueries: [{
            width: 800,
            cols: 4
        }, {
            width: 600,
            cols: 2
        }, {
            width: 320,
            cols: 1
        }],
        caption: 'zoom',
        displayType: 'lazyLoading',
        displayTypeSpeed: 100
    });


    /*********************************
        re-layout after a resize
     *********************************/
    // Cube Portfolio 2.1.1 skips its own resize layout whenever
    // window.innerHeight equals screen.height (fullscreen, app-mode and
    // some phone browsers, device emulators), which leaves the desktop
    // columns on a phone-sized screen. When the grid width has changed
    // and the plugin did not catch up, run its layout steps here.
    var resizeTimer;
    $(window).on('resize.rnpcGrid orientationchange.rnpcGrid', function() {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function() {
            var cbp = $.data(gridContainer[0], 'cubeportfolio'),
                width = gridContainer.outerWidth();
            if (!cbp || !cbp.blocksObj || cbp.width === width) {
                return;
            }
            cbp.width = width;
            cbp._responsiveLayout();
            cbp._layout();
            cbp.positionateItems();
            cbp._resizeMainContainer();
        }, 200); // after the plugin's own 80ms debounce
    });


    /*********************************
        add listener for filters
     *********************************/
    if (filtersContainer.hasClass('cbp-l-filters-dropdown')) {
        wrap = filtersContainer.find('.cbp-l-filters-dropdownWrap');

        wrap.on({
            'mouseover.cbp': function() {
                wrap.addClass('cbp-l-filters-dropdownWrap-open');
            },
            'mouseleave.cbp': function() {
                wrap.removeClass('cbp-l-filters-dropdownWrap-open');
            }
        });

        filtersCallback = function(me) {
            wrap.find('.cbp-filter-item').removeClass('cbp-filter-item-active');
            wrap.find('.cbp-l-filters-dropdownHeader').text(me.text());
            me.addClass('cbp-filter-item-active');
            wrap.trigger('mouseleave.cbp');
        };
    } else {
        filtersCallback = function(me) {
            me.addClass('cbp-filter-item-active').siblings().removeClass('cbp-filter-item-active');
            me.attr('aria-pressed', 'true').siblings().attr('aria-pressed', 'false');
        };
    }

    filtersContainer.on('click.cbp', '.cbp-filter-item', function() {
        var me = $(this);

        if (me.hasClass('cbp-filter-item-active')) {
            return;
        }

        // get cubeportfolio data and check if is still animating (reposition) the items.
        // (skip the click entirely, so the Show more state stays in step)
        if ($.data(gridContainer[0], 'cubeportfolio').isAnimating) {
            return;
        }
        filtersCallback.call(null, me);

        // filter the items (first 8 only)
        currentFilter = me.data('filter');
        gridContainer.cubeportfolio('filter', markTop(currentFilter), function() {});
    });

    moreButton.on('click', function() {
        var cbp = $.data(gridContainer[0], 'cubeportfolio');
        if (cbp && cbp.isAnimating) {
            return;
        }
        var firstNew = gridContainer.find('.cbp-item').filter(currentFilter === '*' ? '*' : currentFilter).not('.pf-top').first();
        moreButton.prop('hidden', true);
        lessButton.prop('hidden', false);
        gridContainer.cubeportfolio('filter', currentFilter, function() {
            // keep keyboard users in place: move focus to the first new photo
            firstNew.find('.cbp-lightbox').trigger('focus');
        });
    });


    lessButton.on('click', function() {
        var cbp = $.data(gridContainer[0], 'cubeportfolio');
        if (cbp && cbp.isAnimating) {
            return;
        }
        gridContainer.cubeportfolio('filter', markTop(currentFilter), function() {});
        // back to the top of the section; keyboard users continue from there
        section.setAttribute('tabindex', '-1');
        section.focus({ preventScroll: true });
        section.scrollIntoView({ behavior: 'smooth' });
    });


    /*********************************
        photo popup: buttons work with Tab
     *********************************/
    // The plugin builds Close, Previous and Next from plain divs. Make
    // them buttons, keep Tab inside the open popup, and go back to the
    // photo it was opened from when it closes.
    var popupButtons = ['.cbp-popup-close', '.cbp-popup-prev', '.cbp-popup-next'],
        opener = null;

    function openPopup() {
        return $('.cbp-popup-lightbox:visible');
    }

    // this runs just before the plugin's own handler opens the popup
    gridContainer.on('click', '.cbp-lightbox', function() {
        var link = this;
        setTimeout(function() {
            var popup = openPopup();
            if (!popup.length) {
                return;
            }
            opener = link;
            popup.attr({ role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Photo viewer' });
            popup.find(popupButtons.join()).attr({ role: 'button', tabindex: '0' });
            popup.find('.cbp-popup-close').attr('aria-label', 'Close');
            popup.find('.cbp-popup-prev').attr('aria-label', 'Previous photo');
            popup.find('.cbp-popup-next').attr('aria-label', 'Next photo');
            // the buttons stay hidden until the photo has loaded
            var waiting = setInterval(function() {
                if (!openPopup().length) {
                    clearInterval(waiting);
                } else if (popup.hasClass('cbp-popup-ready')) {
                    clearInterval(waiting);
                    popup.find('.cbp-popup-close').trigger('focus');
                }
            }, 50);
        }, 0);
    });

    $(document).on('keydown.rnpcPopup', function(e) {
        var popup = openPopup(),
            buttons, i;
        if (!popup.length) {
            return;
        }
        if (e.which === 9) { // Tab: Close, Previous, Next, then round again
            e.preventDefault();
            buttons = $.map(popupButtons, function(selector) {
                return popup.find(selector).filter(':visible').get();
            });
            i = $.inArray(document.activeElement, buttons);
            if (i === -1) {
                i = e.shiftKey ? 0 : -1;
            }
            i = (i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length;
            buttons[i].focus();
        } else if ((e.which === 13 || e.which === 32) && $(e.target).is(popupButtons.join())) {
            e.preventDefault();
            if (!e.originalEvent.repeat) {
                e.target.click();
            }
        }
    });

    // closed by the button, the backdrop or Esc
    $(document).on('click.rnpcPopup keydown.rnpcPopup', function() {
        setTimeout(function() {
            if (opener && !openPopup().length) {
                opener.focus({ preventScroll: true });
                opener = null;
            }
        }, 0);
    });


    /*********************************
        activate counter for filters
     *********************************/
    gridContainer.cubeportfolio('showCounter', filtersContainer.find('.cbp-filter-item'), function() {
        // read from url and change filter active
        var match = /#cbpf=(.*?)([#|?&]|$)/gi.exec(location.href),
            item;
        if (match !== null) {
            item = filtersContainer.find('.cbp-filter-item').filter('[data-filter="' + match[1] + '"]');
            if (item.length) {
                filtersCallback.call(null, item);
            }
        }
    });

})(jQuery, window, document);
