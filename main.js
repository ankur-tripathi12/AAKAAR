/* AAKAAR site scripts. Settings live in js/config.js. */
(function () {
  'use strict';
  var cfg = window.AAKAAR_CONFIG || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- settings flow into the page ---------- */
  $$('[data-cfg]').forEach(function (el) {
    var k = el.getAttribute('data-cfg');
    if (k === 'phone' && cfg.phoneDisplay) el.textContent = cfg.phoneDisplay;
    if (k === 'email' && cfg.email) el.textContent = cfg.email;
  });
  $$('[data-cfg-href]').forEach(function (el) {
    var k = el.getAttribute('data-cfg-href');
    if (k === 'wa' && cfg.whatsapp) el.setAttribute('href', 'https://wa.me/' + cfg.whatsapp);
    if (k === 'mail' && cfg.email) el.setAttribute('href', 'mailto:' + cfg.email);
  });

  /* ---------- header ---------- */
  var header = $('.site-header');
  var menuBtn = $('.menu-btn');
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle('scrolled', (window.scrollY || 0) > 24);
  }
  if (header) {
    onScrollHeader();
    window.addEventListener('scroll', onScrollHeader, { passive: true });
  }
  if (menuBtn && header) {
    menuBtn.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('open')) {
        header.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); menuBtn.focus();
      }
    });
    $$('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('seen'); });
  }

  /* ---------- hero lettering drift ---------- */
  var giant = $('#giant');
  if (giant && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || 0;
        if (y < 900) giant.style.transform = 'translate3d(0,' + (y * 0.14).toFixed(1) + 'px,0)';
        ticking = false;
      });
    }, { passive: true });
  }

  /* ---------- custom cursor ring (mouse only) ---------- */
  var ring = $('#ring');
  if (ring && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
    var tx = 0, ty = 0, x = 0, y2 = 0, started = false;
    document.addEventListener('pointermove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!started) { x = tx; y2 = ty; started = true; ring.classList.add('on'); }
      var t = e.target && e.target.closest ? e.target.closest('a,button,summary,.hov,select,input,textarea,label') : null;
      ring.classList.toggle('big', !!t);
    });
    document.addEventListener('mouseleave', function () { ring.classList.remove('on'); started = false; });
    (function loop() {
      x += (tx - x) * 0.18; y2 += (ty - y2) * 0.18;
      ring.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y2.toFixed(1) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- copy buttons ---------- */
  function copyText(text, done) {
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(t); t.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t); done(ok);
    }
    try { navigator.clipboard.writeText(text).then(function () { done(true); }, fallback); } catch (e) { fallback(); }
  }
  $$('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-copy');
      var text = k === 'email' ? cfg.email : cfg.phoneDisplay;
      copyText(text || '', function (ok) {
        btn.textContent = ok ? 'Copied' : 'Select and copy by hand';
        setTimeout(function () { btn.textContent = label; }, 1800);
      });
    });
  });

  /* ---------- currency (pricing page) ---------- */
  var cur = 'INR';
  try { var saved = localStorage.getItem('aakaar-cur'); if (saved === 'INR' || saved === 'USD') cur = saved; } catch (e) {}
  var rate = cfg.usdRate || 82;
  function fmt(n, c) { return c === 'INR' ? '₹' + n.toLocaleString('en-IN') : '$' + n.toLocaleString('en-US'); }
  function usd(n) { return Math.round(n / rate / 10) * 10; }
  var listeners = [];
  function setCur(c) {
    cur = c;
    try { localStorage.setItem('aakaar-cur', c); } catch (e) {}
    $$('[data-inr]').forEach(function (el) { el.textContent = c === 'INR' ? el.getAttribute('data-inr') : el.getAttribute('data-usd'); });
    $$('.cur').forEach(function (el) { el.textContent = c === 'INR' ? '₹' : '$'; });
    $$('.seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cur') === c)); });
    listeners.forEach(function (fn) { fn(); });
  }
  $$('.seg button').forEach(function (b) { b.addEventListener('click', function () { setCur(b.getAttribute('data-cur')); }); });

  /* ---------- build-your-own estimate ---------- */
  var est = $('#est-form');
  if (est) {
    var PAGES = { '1': [10000, 15000], '5': [25000, 40000], '6': [45000, 70000] };
    var ADD = { login: [20000, 35000], admin: [15000, 30000], seo: [4000, 8000] };
    var LABEL = { '1': '1 page', '5': 'Up to 5 pages', '6': '6 or more pages', login: 'user login and database', admin: 'admin panel or dashboard', seo: 'SEO setup and analytics' };
    var outEl = $('#est-out'), sumEl = $('#est-sum'), goEl = $('#est-go');
    var updateEst = function () {
      var p = ($('input[name=pages]:checked', est) || {}).value || '5';
      var lo = PAGES[p][0], hi = PAGES[p][1], parts = [LABEL[p]], full = false;
      Object.keys(ADD).forEach(function (k) {
        var cb = $('input[name=' + k + ']', est);
        if (cb && cb.checked) { lo += ADD[k][0]; hi += ADD[k][1]; parts.push(LABEL[k]); if (k !== 'seo') full = true; }
      });
      outEl.textContent = cur === 'INR' ? fmt(lo, 'INR') + ' to ' + fmt(hi, 'INR') : fmt(usd(lo), 'USD') + ' to ' + fmt(usd(hi), 'USD');
      sumEl.textContent = parts.join(', ');
      var text = parts.join(', ') + '. About ' + fmt(lo, 'INR') + ' to ' + fmt(hi, 'INR') + ' (' + fmt(usd(lo), 'USD') + ' to ' + fmt(usd(hi), 'USD') + ')';
      goEl.setAttribute('href', 'contact.html?service=' + encodeURIComponent(full ? 'Full-stack web app' : 'Business website or landing page') + '&est=' + encodeURIComponent(text) + '#form');
    };
    est.addEventListener('change', updateEst);
    listeners.push(updateEst);
    updateEst();
  }

  /* ---------- budget-first box ---------- */
  var bform = $('#budget-form');
  if (bform) {
    var bin = $('#budget-in'), bgo = $('#budget-go');
    var updateB = function () {
      var v = parseInt(String(bin.value).replace(/[^0-9]/g, ''), 10);
      bgo.setAttribute('href', 'contact.html' + (v ? '?budget=' + v + '&cur=' + cur : '') + '#form');
    };
    bin.addEventListener('input', updateB);
    listeners.push(updateB);
    bform.addEventListener('submit', function (e) { e.preventDefault(); updateB(); window.location.href = bgo.getAttribute('href'); });
    updateB();
  }

  if ($$('.seg button').length || est || bform) setCur(cur);

  /* ---------- contact form ---------- */
  var form = $('#brief');
  if (form) {
    var q = new URLSearchParams(window.location.search);
    var setSel = function (id, v) {
      if (!v) return; var s = $(id); if (!s) return;
      for (var i = 0; i < s.options.length; i++) if (s.options[i].value === v) { s.value = v; return; }
    };
    setSel('#f-service', q.get('service'));
    setSel('#f-pkg', q.get('package'));
    var bud = q.get('budget');
    if (bud && /^[0-9]+$/.test(bud)) $('#f-budget').value = bud;
    if (q.get('cur') === 'USD' || q.get('cur') === 'INR') $('#f-cur').value = q.get('cur');
    var estText = (q.get('est') || '').slice(0, 300);
    var estBox = $('#est-line');
    if (estText) { estBox.hidden = false; $('#est-text').textContent = estText; }

    var msg = $('#msg');
    var say = function (t, err) { msg.textContent = t; msg.className = 'msg' + (err ? ' err' : ''); };
    var val = function (id) { return ($(id).value || '').trim(); };
    var budgetText = function () {
      var b = val('#f-budget'); if (!b) return '';
      var n = parseInt(b.replace(/[^0-9]/g, ''), 10); if (!n) return '';
      return fmt(n, $('#f-cur').value);
    };
    var brief = function () {
      var first = (cfg.owner || 'there').split(' ')[0];
      return [
        'Hi ' + first + ', I found ' + (cfg.name || 'your website') + '.',
        val('#f-name') ? 'Name: ' + val('#f-name') : '',
        val('#f-contact') ? 'Contact: ' + val('#f-contact') : '',
        'Service: ' + $('#f-service').value,
        'Package: ' + $('#f-pkg').value,
        budgetText() ? 'Budget: ' + budgetText() : '',
        estText ? 'Estimate: ' + estText : '',
        val('#f-details') ? 'Details: ' + val('#f-details') : ''
      ].filter(Boolean).join('\n');
    };
    var syncWa = function () {
      $('#send-wa').setAttribute('href', 'https://wa.me/' + cfg.whatsapp + '?text=' + encodeURIComponent(brief()));
    };
    $$('input,select,textarea', form).forEach(function (el) { el.addEventListener('input', syncWa); el.addEventListener('change', syncWa); });
    syncWa();

    $('#copy-brief').addEventListener('click', function () {
      copyText(brief(), function (ok) { say(ok ? 'Copied. Paste it into an email or any chat app.' : 'Could not copy. Select the details and copy them by hand.', !ok); });
    });

    var sendBtn = $('#send-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if ($('#f-hp').value) return; /* honeypot */
      if (!form.reportValidity()) return;
      if (!cfg.formKey || !cfg.formService) {
        say('The enquiry form is not connected yet. Please use WhatsApp or copy the message.', true); return;
      }
      var url, payload;
      var fields = {
        name: val('#f-name'), email: val('#f-contact'), contact: val('#f-contact'),
        service: $('#f-service').value, package: $('#f-pkg').value, budget: budgetText(),
        estimate: estText, details: val('#f-details'), message: brief()
      };
      if (cfg.formService === 'formspree') {
        url = 'https://formspree.io/f/' + cfg.formKey; payload = fields;
      } else {
        url = 'https://api.web3forms.com/submit';
        payload = Object.assign({ access_key: cfg.formKey, subject: 'New enquiry from ' + (cfg.name || 'your website'), from_name: val('#f-name') }, fields);
      }
      sendBtn.disabled = true; say('Sending…');
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok && j.success !== false, j: j }; }); })
        .then(function (res) {
          sendBtn.disabled = false;
          if (res.ok) { say('Thanks, your enquiry is sent. I reply within 24 hours.'); form.reset(); syncWa(); }
          else say('Could not send the enquiry. Please try WhatsApp or copy the message instead.', true);
        })
        .catch(function () { sendBtn.disabled = false; say('Could not send the enquiry. Please try WhatsApp or copy the message instead.', true); });
    });
  }
})();
