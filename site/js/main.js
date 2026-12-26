// Shared header and footer, injected on every page. Needs mark.js loaded first.

// Google Analytics (GA4): skipped on local dev so test visits stay out of the data
(function () {
  var host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1' || host === '') return;

  var GA_ID = 'G-29J46PZ46J';
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID);
})();

// Last day each campaign runs. After it, everything marked data-campaign="name" hides itself
// and everything marked data-campaign-ended="name" appears.
var CAMPAIGNS = { 'simply-give': '2026-12-26' };

var MAP_URL = 'https://maps.google.com/?q=607+S+Main+St+Huron+OH+44839';
var FACEBOOK_URL = 'https://www.facebook.com/profile.php?id=100067649997052';

var brand = '<span class="brand__mark">' + MARK_SVG + '</span>'
  + '<span class="brand__name"><strong>Huron Helping Hands</strong><span>Food Pantry, since 1996</span></span>';

var giveLinks = ''
  + '<a href="ways-to-give-monetary.html">Monetary Donations</a>'
  + '<a href="ways-to-give-current-needs.html">Current Needs</a>'
  + '<a href="ways-to-give-guidelines.html">Donation Guidelines</a>';

var involvedLinks = ''
  + '<a href="get-involved-volunteers.html">Volunteer</a>'
  + '<a href="get-involved-projects.html" data-campaign="simply-give">Projects &amp; Campaigns</a>';

var chevron = '<svg class="chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';

var siteHeader = ''
  + '<a href="#main-content" class="skip-link">Skip to content</a>'
  + '<header class="site-header">'
  + '  <div class="topline"><div class="wrap">'
  + '    <span class="topline__hours">Open <b>Wed 9&ndash;3</b> and <b>Thu 10&ndash;2</b></span>'
  + '    <a class="topline__address" href="' + MAP_URL + '" target="_blank" rel="noopener">607 S. Main St, Huron</a>'
  + '    <a href="tel:4196160088">419-616-0088</a>'
  + '  </div></div>'
  + '  <div class="masthead wrap">'
  + '    <a href="index.html" class="brand">' + brand + '</a>'
  + '    <button class="nav-toggle" aria-expanded="false" aria-controls="site-nav">Menu</button>'
  + '    <nav id="site-nav" class="nav" aria-label="Main">'
  + '      <a href="index.html">Home</a>'
  + '      <a href="about.html">About</a>'
  + '      <a href="events.html">Events</a>'
  + '      <details name="nav"><summary>Ways to Give' + chevron + '</summary><div class="nav__sub">' + giveLinks + '</div></details>'
  + '      <details name="nav"><summary>Get Involved' + chevron + '</summary><div class="nav__sub">' + involvedLinks + '</div></details>'
  + '      <a class="btn btn--red nav__help" href="receiving-goods.html">How We Can Help</a>'
  + '    </nav>'
  + '  </div>'
  + '</header>';

var siteFooter = ''
  + '<footer class="site-footer">'
  + '  <div class="wrap site-footer__cols">'
  + '    <div class="brand">' + brand + '</div>'
  + '    <div><h2>Visit</h2><p>607 S. Main St<br>Huron, OH 44839</p><p><a href="' + MAP_URL + '" target="_blank" rel="noopener">Get directions</a></p></div>'
  + '    <div><h2>Hours</h2><p>Wed: 9:00 AM &ndash; 3:00 PM<br>Thu: 10:00 AM &ndash; 2:00 PM</p><p><a href="' + FACEBOOK_URL + '" target="_blank" rel="noopener">Follow us on Facebook</a></p></div>'
  + '    <div><h2>Contact</h2><p>General: <a href="tel:4196160088">419-616-0088</a><br>Appointments: <a href="tel:4193660524">419-366-0524</a></p><p><a href="mailto:huronfoodpantry@gmail.com">huronfoodpantry@gmail.com</a></p></div>'
  + '  </div>'
  + '  <p class="wrap site-footer__legal">&copy; ' + new Date().getFullYear() + ' Huron Helping Hands Food Pantry. Registered 501(c)(3) nonprofit.</p>'
  + '</footer>';

document.body.insertAdjacentHTML('afterbegin', siteHeader);
document.body.insertAdjacentHTML('beforeend', siteFooter);

document.querySelectorAll('[data-mark]').forEach(function (el) { el.innerHTML = MARK_SVG; });

function campaignOver(name) {
  var lastDay = CAMPAIGNS[name];
  return !lastDay || new Date() > new Date(lastDay + 'T23:59:59');
}
document.querySelectorAll('[data-campaign]').forEach(function (el) {
  el.hidden = campaignOver(el.getAttribute('data-campaign'));
});
document.querySelectorAll('[data-campaign-ended]').forEach(function (el) {
  el.hidden = !campaignOver(el.getAttribute('data-campaign-ended'));
});

var page = window.location.pathname.split('/').pop() || 'index.html';
document.querySelectorAll('.nav a').forEach(function (a) {
  if (a.getAttribute('href') !== page) return;
  a.setAttribute('aria-current', 'page');
  var group = a.closest('details');
  if (group) group.classList.add('nav__current');
});

var navToggle = document.querySelector('.nav-toggle');
var nav = document.querySelector('.nav');
navToggle.addEventListener('click', function () {
  var open = nav.classList.toggle('nav--open');
  navToggle.setAttribute('aria-expanded', String(open));
  navToggle.textContent = open ? 'Close' : 'Menu';
});

function closeSubmenus(except) {
  nav.querySelectorAll('details[open]').forEach(function (d) { if (d !== except) d.open = false; });
}
document.addEventListener('click', function (e) { closeSubmenus(e.target.closest('.nav details')); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSubmenus(); });
