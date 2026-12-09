/* Todavía · Agenda 2027 */
(function () {
  'use strict';

  // ====== CONFIGURACIÓN: edita solo estas líneas ======
  var CHECKOUT_URL = 'https://pay.hotmart.com/E108516743S?off=3mddami5';  // link de pago de Hotmart (oferta 3mddami5)
  // El precio de la página es el mismo que cobra Hotmart. Si cambia en Hotmart, cámbialo aquí y en el HTML.
  var price = 5;
  // Comienzo de 2027 en Ciudad de México (la más occidental de las grandes ciudades de la región).
  var YEAR_STARTS = new Date('2027-01-01T06:00:00Z');
  // =====================================================

  var hasCheckout = /^https?:\/\//.test(CHECKOUT_URL);

  // Días reales que faltan para 2027 (fecha del calendario, no un contador de oferta)
  var daysEl = document.querySelector('[data-days]');
  if (daysEl) {
    var days = Math.ceil((YEAR_STARTS.getTime() - Date.now()) / 86400000);
    if (days > 1) daysEl.textContent = 'Faltan ' + days + ' días para 2027';
    else if (days === 1) daysEl.textContent = 'Mañana empieza 2027';
    else daysEl.textContent = '2027 ya empezó: todavía estás a tiempo';
  }

  // Los enlaces a una pregunta frecuente la abren
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    var target = document.getElementById(a.getAttribute('href').slice(1));
    if (target && target.tagName === 'DETAILS') a.addEventListener('click', function () { target.open = true; });
  });

  // Todos los botones de compra van directo al pago de Hotmart y envían InitiateCheckout al Píxel de Meta.
  // El link ya está escrito en el HTML (funciona aunque este script no cargue); aquí solo se suman los datos de campaña.
  var buttons = document.querySelectorAll('.js-buy');
  buttons.forEach(function (a) {
    if (hasCheckout) {
      var url = new URL(CHECKOUT_URL);
      // Pasa los parámetros de la campaña (utm_*, fbclid…) a Hotmart para no perder la atribución
      new URLSearchParams(location.search).forEach(function (v, k) { if (!url.searchParams.has(k)) url.searchParams.set(k, v); });
      a.href = url.toString();
    }
    a.addEventListener('click', function () {
      if (typeof window.fbq === 'function') {
        window.fbq('track', 'InitiateCheckout', {
          value: price,
          currency: 'USD',
          content_name: 'Todavía · Agenda 2027',
          content_type: 'product',
          content_ids: ['todavia-2027']
        });
      }
      if (window.dataLayer) window.dataLayer.push({ event: 'begin_checkout', cta: a.dataset.cta });
    });
  });

  // Botón fijo en móvil: aparece al salir del hero, se oculta cuando hay otro CTA de venta a la vista
  var sticky = document.querySelector('[data-sticky]');
  var hero = document.querySelector('.hero');
  var offer = document.getElementById('oferta');
  var closing = document.querySelector('.closing');
  if (sticky && hero && 'IntersectionObserver' in window) {
    var heroVisible = true, saleVisible = false;
    var stickyLink = sticky.querySelector('a');
    var update = function () {
      var show = !heroVisible && !saleVisible;
      sticky.classList.toggle('is-visible', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
      stickyLink.tabIndex = show ? 0 : -1;
    };
    new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; update(); }, { rootMargin: '0px 0px -40% 0px' }).observe(hero.querySelector('.hero-cta'));
    var seen = new Map();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen.set(en.target, en.isIntersecting); });
      saleVisible = Array.from(seen.values()).some(Boolean);
      update();
    }, { threshold: 0.15 });
    [offer, closing].forEach(function (el) { if (el) io.observe(el); });
  }

  // FAQ: solo una respuesta abierta a la vez
  var items = document.querySelectorAll('.faq details');
  items.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) items.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });
})();
