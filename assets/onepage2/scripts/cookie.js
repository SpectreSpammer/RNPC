// Utility functions for cookie operations
function setCookie(name, value, days) {
    let expires = "";
    if (days) {
        let date = new Date();
        date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
        expires = "; expires=" + date.toUTCString();
    }
    document.cookie = name + "=" + (value || "") + expires + "; path=/";
}

function getCookie(name) {
    let nameEQ = name + "=";
    let ca = document.cookie.split(';');
    for(let i=0; i < ca.length; i++) {
        let c = ca[i];
        while (c.charAt(0) == ' ') c = c.substring(1, c.length);
        if (c.indexOf(nameEQ) == 0) return c.substring(nameEQ.length, c.length);
    }
    return null;
}

function eraseCookie(name) {
    document.cookie = name +'=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
}

function hideCookieBanner() {
    document.getElementById('cookieConsent').style.display = 'none';
}

// Cookie consent buttons
function acceptCookies() {
    setCookie('cookieConsent', 'accepted', 30);
    hideCookieBanner();
}

function rejectCookies() {
    setCookie('cookieConsent', 'rejected', 30);
    hideCookieBanner();
}

// Hide the banner on page load if the visitor already chose
window.addEventListener('load', function() {
    let consent = getCookie('cookieConsent');
    if (consent === 'accepted' || consent === 'rejected') {
        hideCookieBanner();
    }
});
