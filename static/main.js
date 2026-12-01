(function () {
  'use strict';
  window.mobiluxReady = true;

  // --- Brand intro (splash) ------------------------------------------------------
  // Once per visit (sessionStorage), at least 1.5 s so the brand is seen and at most 2.8 s
  // even if photos are still loading. Then it slides up and the hero enters (.pronto).
  (function () {
    var el = document.getElementById('intro'), h = document.documentElement;
    var pronto = function () { h.classList.add('pronto'); };
    if (!el || h.classList.contains('sem-intro')) { if (el) el.remove(); requestAnimationFrame(pronto); return; }
    try { sessionStorage.setItem('mbx-intro', '1'); } catch (e) {}
    var t0 = performance.now(), foi = false;
    var sai = function () {
      if (foi) return; foi = true;
      var falta = Math.max(0, 1500 - (performance.now() - t0));
      setTimeout(function () {
        el.classList.add('sai'); h.classList.add('intro-fim');
        setTimeout(pronto, 250); setTimeout(function () { el.remove(); }, 900);
      }, falta);
    };
    if (document.readyState === 'complete') sai(); else window.addEventListener('load', sai);
    setTimeout(sai, 2800);
  })();

  // --- Mobile menu -----------------------------------------------------------
  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    var label = toggle.querySelector('.sr-only');
    var header = document.querySelector('.site-header'), root = document.documentElement;
    // Lock the page behind the open menu. overflow:hidden does not stop scrolling on iPhone,
    // so the body is fixed where it was and put back on close.
    var lockedY = 0, locked = false;
    var lock = function (on) {
      var st = document.body.style;
      if (on && !locked) {
        locked = true; lockedY = window.scrollY;
        root.style.setProperty('--hh', header.getBoundingClientRect().height + 'px');
        st.position = 'fixed'; st.top = (-lockedY) + 'px'; st.left = '0'; st.right = '0'; st.width = '100%';
      } else if (!on && locked) {
        locked = false;
        st.position = st.top = st.left = st.right = st.width = '';
        window.scrollTo({ top: lockedY, left: 0, behavior: 'instant' });
      }
    };
    var setOpen = function (open) {
      // Lock before the header turns fixed (the page gets shorter and the scroll would clamp);
      // on close, put the header back first and then restore the scroll.
      if (open) lock(true);
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('menu-on', open);
      if (!open) lock(false);
      label.textContent = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', function (event) {
      if (event.matches) setOpen(false);
    });
  }

  // --- Localized form validation messages --------------------------------------
  // Native messages follow the browser language; these follow the page language.
  document.querySelectorAll('form[data-msg-required]').forEach(function (form) {
    form.querySelectorAll('input, select, textarea').forEach(function (field) {
      field.addEventListener('invalid', function () {
        if (field.validity.valueMissing) field.setCustomValidity(form.dataset.msgRequired);
        else if (field.validity.typeMismatch) field.setCustomValidity(form.dataset.msgEmail);
      });
      field.addEventListener('input', function () { field.setCustomValidity(''); });
    });
  });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Boarding pass ---------------------------------------------------------------
  // Home (teaser): the destination flips through every stop of both routes once, then
  // lands on "?" again; hovering restarts it. Booking page (live): fills in from the form.
  (function () {
    var tk = document.querySelector('[data-ticket]');
    if (!tk) return;
    var places = {};
    tk.dataset.places.split(';').forEach(function (part) {
      var kv = part.split(':'); places[kv[0]] = kv[1].split('|');
    });
    var flipTo = function (el, text) {
      if (!el || el.textContent === text) return;
      el.textContent = text;
      el.classList.remove('flip'); void el.offsetWidth; el.classList.add('flip');
    };
    var to = tk.querySelector('[data-tk="to"]');
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (tk.dataset.ticket === 'teaser') {
      if (still) return;
      var all = places.city.concat(places.nature), i = 0, timer = null;
      var run = function () {
        if (timer) return;
        i = 0;
        timer = setInterval(function () {
          if (i >= all.length) { clearInterval(timer); timer = null; flipTo(to, '?'); return; }
          flipTo(to, all[i++]);
        }, 1300);
      };
      // start when the intro has gone and the ticket is on screen
      new IntersectionObserver(function (e) {
        if (e[0].isIntersecting) setTimeout(run, document.documentElement.classList.contains('pronto') ? 300 : 2600);
      }).observe(tk);
      tk.addEventListener('mouseenter', run);
      return;
    }

    if (tk.dataset.ticket === 'live') {
      var form = document.querySelector('.form-section form');
      if (!form) return;
      var field = function (n) { return form.elements[n]; };
      var set = function (key, text) {
        var el = tk.querySelector('[data-tk="' + key + '"]');
        if (!el || el.textContent === text) return;
        el.textContent = text;
        el.classList.remove('flip', 'cambia'); void el.offsetWidth; el.classList.add('flip', 'cambia');
      };
      var you = tk.querySelector('[data-tk="name"]').textContent;
      var open = tk.querySelector('[data-tk="date"]').textContent;
      var fmt = function (v) {
        if (!v) return open;
        var d = new Date(v + 'T12:00:00');
        return isNaN(d) ? open : d.toLocaleDateString(document.documentElement.lang, { day: 'numeric', month: 'short', year: 'numeric' });
      };
      var update = function () {
        var code = field('package').value;
        set('package', field('package').selectedOptions[0].text);
        set('to', places[code][0]);
        set('stops', places[code].join(' \u00b7 '));
        set('name', field('name').value.trim() || you);
        set('date', fmt(field('departure_date').value));
        set('people', field('passengers').value);
      };
      form.addEventListener('input', update);
      form.addEventListener('change', update);
      update();
    }
  })();

  // --- Booking call to action ---------------------------------------------------------
  // Appears once the first buttons on the page leave the screen; hides over the footer.
  (function () {
    var dock = document.querySelector('[data-cta-dock]');
    if (!dock || !('IntersectionObserver' in window)) { if (dock) dock.classList.add('on'); return; }
    var first = document.querySelector('.hero .actions, .subhero, main section');
    var footer = document.querySelector('.site-footer');
    var away = false, atEnd = false;
    var show = function () { dock.classList.toggle('on', away && !atEnd); };
    new IntersectionObserver(function (e) { away = !e[0].isIntersecting; show(); }).observe(first);
    new IntersectionObserver(function (e) { atEnd = e[0].isIntersecting; show(); }).observe(footer);
  })();

  // --- The road and the window view ------------------------------------------------------
  // One scroll handler, once per frame: the coach drives along the road under the header
  // (stops light up as it passes each section) and photos with [data-window] slide gently.
  (function () {
    var road = document.querySelector('.road');
    if (!road) return;
    var line = road.querySelector('.road-line'), coach = road.querySelector('.road-coach');
    var stopsBox = road.querySelector('.road-stops');
    var sections = [].slice.call(document.querySelectorAll('[data-stop]'));
    var dots = sections.map(function () { var b = document.createElement('b'); stopsBox.appendChild(b); return b; });
    var windows = [].slice.call(document.querySelectorAll('[data-window] img'));
    // only photos near the screen are moved (IntersectionObserver keeps the list)
    var near = [];
    if ('IntersectionObserver' in window) {
      var wio = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var img = e.target.querySelector('img'), i = near.indexOf(img);
          if (e.isIntersecting && i < 0) near.push(img); else if (!e.isIntersecting && i >= 0) near.splice(i, 1);
        });
      }, { rootMargin: '20% 0px' });
      windows.forEach(function (img) { wio.observe(img.parentElement); });
    } else { near = windows; }
    var roadW = road.clientWidth;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var max = 1, at = [];
    var measure = function () {
      max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      at = sections.map(function (s, i) {
        var p = Math.min(1, Math.max(0, (s.getBoundingClientRect().top + window.scrollY - 80) / max));
        dots[i].style.left = (p * 100) + '%';
        return p;
      });
    };
    var ticking = false;
    var frame = function () {
      ticking = false;
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      line.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      coach.style.transform = 'translateX(' + Math.round(p * (roadW - 36)) + 'px)';
      road.classList.toggle('moving', p > 0.01);
      dots.forEach(function (d, i) { d.classList.toggle('on', p >= at[i] - 0.002); });
      if (still) return;
      var vh = window.innerHeight;
      // read every position first, then write: no layout thrashing
      var ks = near.map(function (img) {
        var r = img.parentElement.getBoundingClientRect();
        return ((r.top + r.height / 2) - vh / 2) / vh; // -1..1 while it crosses the screen
      });
      near.forEach(function (img, i) {
        img.style.translate = (ks[i] * -6).toFixed(2) + '% ' + (ks[i] * -3).toFixed(2) + '%';
      });
    };
    var onScroll = function () { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { roadW = road.clientWidth; measure(); onScroll(); });
    window.addEventListener('load', function () { measure(); onScroll(); });
    measure(); frame();
  })();

  // --- Hero drift only while the hero is on screen -------------------------------------
  (function () {
    var hero = document.querySelector('.hero');
    if (!hero || !('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (e) { hero.classList.toggle('hero-off', !e[0].isIntersecting); }).observe(hero);
  })();

  // --- Coach build ---------------------------------------------------------------
  // While the pinned stage scrolls past, map progress (0..1) to the line drawing,
  // the photo reveal, the lights and the active step. Listens to scroll only
  // while the section is near the viewport, and updates once per frame.
  var build = document.querySelector('[data-build]');
  if (build && !reduceMotion && 'IntersectionObserver' in window) {
    var sticky = build.querySelector('.build-sticky');
    var ticking = false;
    var clamp = function (value) { return value < 0 ? 0 : value > 1 ? 1 : value; };
    var range = function (p, start, end) { return clamp((p - start) / (end - start)); };

    var update = function () {
      ticking = false;
      var top = parseFloat(getComputedStyle(sticky).top) || 0;
      var distance = build.offsetHeight - sticky.offsetHeight;
      var p = distance > 0 ? clamp((top - build.getBoundingClientRect().top) / distance) : 1;
      build.style.setProperty('--draw', range(p, 0, 0.2).toFixed(3));
      build.style.setProperty('--reveal', range(p, 0.24, 0.56).toFixed(3));
      build.style.setProperty('--glow', range(p, 0.58, 0.76).toFixed(3));
      build.dataset.step = p < 0.22 ? '0' : p < 0.57 ? '1' : p < 0.8 ? '2' : '3';
    };
    var onScroll = function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    };

    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) {
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        update();
      } else {
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onScroll);
      }
    }, { rootMargin: '50% 0px' }).observe(build);
    update();
  }

  // --- Scroll reveal -------------------------------------------------------------
  // Elements with [data-reveal] start hidden (CSS, only when .js is set and motion
  // is allowed) and are shown once when they enter the viewport. Siblings inside a
  // [data-stagger] parent that appear together get increasing delays.
  var items = document.querySelectorAll('[data-reveal]');
  var show = function (el) { el.classList.add('is-visible'); };

  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach(show);
    return;
  }

  var STAGGER_MS = 110;
  var MAX_STEPS = 5;
  var observer = new IntersectionObserver(function (entries) {
    var steps = new Map();
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      var group = el.parentElement;
      if (group && group.hasAttribute('data-stagger')) {
        var step = steps.get(group) || 0;
        steps.set(group, step + 1);
        el.style.setProperty('--reveal-delay', Math.min(step, MAX_STEPS) * STAGGER_MS + 'ms');
      }
      show(el);
      observer.unobserve(el);
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });

  items.forEach(function (el) { observer.observe(el); });
})();
