// Shared header and footer for the mockup pages.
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

var header = ''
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

var footer = ''
  + '<footer class="site-footer">'
  + '  <div class="wrap site-footer__cols">'
  + '    <div class="brand">' + brand + '</div>'
  + '    <div><h2>Visit</h2><p>607 S. Main St<br>Huron, OH 44839</p><p><a href="' + MAP_URL + '" target="_blank" rel="noopener">Get directions</a></p></div>'
  + '    <div><h2>Hours</h2><p>Wed: 9:00 AM &ndash; 3:00 PM<br>Thu: 10:00 AM &ndash; 2:00 PM</p><p><a href="' + FACEBOOK_URL + '" target="_blank" rel="noopener">Follow us on Facebook</a></p></div>'
  + '    <div><h2>Contact</h2><p>General: <a href="tel:4196160088">419-616-0088</a><br>Appointments: <a href="tel:4193660524">419-366-0524</a></p><p><a href="mailto:huronfoodpantry@gmail.com">huronfoodpantry@gmail.com</a></p></div>'
  + '  </div>'
  + '  <p class="wrap site-footer__legal">&copy; ' + new Date().getFullYear() + ' Huron Helping Hands Food Pantry. Registered 501(c)(3) nonprofit.</p>'
  + '</footer>'
  + '<button class="theme-toggle" type="button"></button>';

document.body.insertAdjacentHTML('afterbegin', header);
document.body.insertAdjacentHTML('beforeend', footer);

document.querySelectorAll('[data-mark]').forEach(function (el) { el.innerHTML = MARK_SVG; });

var page = location.pathname.split('/').pop() || 'index.html';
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

// Mockup-only: switch themes without changing the system setting. ?theme=dark also works.
var root = document.documentElement;
var themeToggle = document.querySelector('.theme-toggle');
function isDark() {
  return root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
}
function labelToggle() { themeToggle.textContent = isDark() ? 'Preview light' : 'Preview dark'; }
var params = new URLSearchParams(location.search);
function setTheme(theme) {
  root.dataset.theme = theme;
  labelToggle();
  document.querySelectorAll('a[href*=".html"]:not([target])').forEach(function (a) {
    a.setAttribute('href', a.getAttribute('href').split('?')[0] + '?theme=' + theme);
  });
}
var requested = params.get('theme');
if (requested === 'dark' || requested === 'light') setTheme(requested);
labelToggle();
themeToggle.addEventListener('click', function () { setTheme(isDark() ? 'light' : 'dark'); });

// Mockup-only: ?campaign=off shows a page the way it looks once Simply Give is over.
if (params.get('campaign') === 'off') {
  document.querySelectorAll('[data-campaign]').forEach(function (el) { el.hidden = true; });
}
