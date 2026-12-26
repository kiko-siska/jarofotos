/* Direction 5 (his "Verzia E"): lightbox, the menu marking the section in view, his fade-up reveal and the client
   code form. Every category also has its own page (<id>/, script kategoria.js).
   Without this script the page is still complete: every photo shows, photos open as image files, the code form submits
   to galeria/?kod=... and the contact links (phone, e-mail, Instagram, Facebook) are plain links. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var menu = $('menu');

  // Every strip tile belongs to the lightbox, including the .more ones CSS hides on the home page,
  // so arrows keep moving through the same category before wrapping around.
  JFLightbox({ selector: 'a[data-lightbox], .strip a.t', group: '.strip', download: true, downloadIcon: true, captions: false });

  // ---------- menu: mark the section in view, keep the marked link visible in the scrolling row ----------
  var links = [].slice.call(menu.querySelectorAll('a[href^="#"]'));
  var sections = links.map(function (a) { return $(a.getAttribute('href').slice(1)); });
  function mark(i) {
    links.forEach(function (a, k) {
      if (k === i) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    if (menu.scrollWidth > menu.clientWidth) {
      var a = links[i];
      var left = a ? a.offsetLeft - (menu.clientWidth - a.offsetWidth) / 2 : 0;
      if (Math.abs(menu.scrollLeft - left) > 8) menu.scrollLeft = left;
    }
  }
  function spy() {
    var y = window.scrollY + window.innerHeight * 0.3;
    var current = 0;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top + window.scrollY <= y) current = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = sections.length - 1;
    mark(current);
  }
  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ticking = false; spy(); });
  }, { passive: true });

  // ---------- his reveal: fade up once, strip tiles one after another (the head script adds .rv-on only when it can finish) ----------
  if (document.documentElement.classList.contains('rv-on')) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.rev').forEach(function (el) {
      var p = el.parentNode;
      if (p.classList.contains('strip')) el.style.transitionDelay = ([].indexOf.call(p.children, el) * 70) + 'ms';
      io.observe(el);
    });
  }

  // ---------- old links: #kat-svadby was a view inside this page, now every category has its own page (svadby/) ----------
  function oldLink() {
    var h = decodeURIComponent(location.hash.slice(1));
    var sec = h.indexOf('kat-') === 0 ? $(h.slice(4)) : null;
    if (sec && sec.classList.contains('cat')) location.replace(sec.querySelector('.cat-all').getAttribute('href'));
  }
  window.addEventListener('hashchange', oldLink);
  oldLink();
  spy();

  // ---------- client code: open the gallery page with the code in the hash (a hash never reaches a server log) ----------
  var form = $('code-form'), input = $('code-input'), err = $('code-err');
  var cfg = window.JAROFOTOS_GALERIA;
  if (cfg && !String(cfg.apiUrl || '').trim()) $('code-demo').hidden = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var code = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!code) {
      err.textContent = 'Zadajte kód zo správy, ktorú ste dostali po focení.';
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      input.focus();
      return;
    }
    location.href = form.getAttribute('action') + '#kod=' + encodeURIComponent(code);
  });
  input.addEventListener('input', function () {
    err.hidden = true;
    input.removeAttribute('aria-invalid');
  });
})();
