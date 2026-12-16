/* Kornerstone Prophetic Ministry — interactions */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  // Sticky header state
  const header = document.querySelector('.site-header');
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu — a full-screen sheet built from the desktop nav, so every
  // page keeps exactly the same links. It lives on <body> (not inside the
  // header) so it always fills the screen with its close button at the top.
  // NEXT_EVENTS feeds the "Next up" card: keep it in step with events.html.
  const NEXT_EVENTS = [
    { slug: 'charity-outreach', title: 'Charity Outreach', when: 'Fri 18 Dec, 9:00 AM WAT', end: '2026-12-18T13:00:00+01:00' },
    { slug: 'cross-over-service', title: 'Cross Over Service', when: 'Wed 30 Dec, 6:00 PM WAT', end: '2026-12-30T22:00:00+01:00' },
  ];
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    const homeLink = links.querySelector('a'); // Home is the first nav link
    const prefix = homeLink ? homeLink.getAttribute('href').replace(/index\.html$/, '').replace(/^\.\/$/, '') : '';
    const logo = document.querySelector('.site-header .logo');
    const watch = document.querySelector('.nav-cta .btn');
    // page name without ".html", so clean and old addresses both match
    const pageOf = (h) => (h || '').split('#')[0].replace(/\/$/, '').split('/').pop().replace(/\.html$/, '').replace(/^(\.|\.\.|index)?$/, 'index');
    const here = pageOf(location.pathname);
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const linkHTML = (a, cls) => {
      const href = a.getAttribute('href');
      const ext = a.target === '_blank' ? ' target="_blank" rel="noopener"' : '';
      const cur = href && !href.includes('#') && pageOf(href) === here && !ext ? ' aria-current="page"' : '';
      return '<a class="' + cls + '" href="' + esc(href) + '"' + ext + cur + '>' + esc(a.textContent.trim()) + '</a>';
    };
    let body = '', gid = 0, giveHref = prefix + 'giving';
    Array.from(links.children).forEach((el) => {
      if (el.matches('a')) { body += linkHTML(el, 'msheet__link'); return; }
      if (!el.matches('.has-dropdown')) return;
      const label = el.querySelector(':scope > a').textContent.trim();
      const kids = Array.from(el.querySelectorAll('.dropdown a'));
      if (label === 'Give' && kids[0]) giveHref = kids[0].getAttribute('href');
      const open = kids.some((k) => !/^https?:/.test(k.getAttribute('href') || '') && pageOf(k.getAttribute('href')) === here);
      const id = 'msheet-g' + (++gid);
      body += '<div class="msheet__group' + (open ? ' is-open' : '') + '"><button class="msheet__head" type="button" aria-expanded="' + open + '" aria-controls="' + id + '">' + esc(label) +
        '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"/></svg></button>' +
        '<div class="msheet__sub" id="' + id + '"' + (open ? '' : ' hidden') + '>' + kids.map((k) => linkHTML(k, 'msheet__sublink')).join('') + '</div></div>';
    });
    const now = Date.now();
    const next = NEXT_EVENTS.find((e) => new Date(e.end).getTime() > now);
    const nextHTML = next ? '<a class="msheet__next" href="' + prefix + 'events/' + next.slug + '"><span class="msheet__next-tag">Next up</span><span class="msheet__next-title">' + esc(next.title) + '</span><span class="msheet__next-when">' + esc(next.when) + '</span></a>' : '';
    const sheet = document.createElement('div');
    sheet.className = 'msheet'; sheet.id = 'mobile-menu'; sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'Menu');
    sheet.innerHTML =
      '<div class="msheet__bar">' + (logo ? '<a class="msheet__logo" href="' + esc(logo.getAttribute('href')) + '"><img src="' + esc((logo.querySelector('.logo-black') || logo.querySelector('img')).getAttribute('src')) + '" alt="Kornerstone Prophetic Ministry" /></a>' : '') +
      '<button class="msheet__close" type="button"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg><span>Close</span></button></div>' +
      '<nav class="msheet__body" aria-label="Primary">' + nextHTML + body + '</nav>' +
      '<div class="msheet__foot">' + (watch ? '<a class="btn btn--blue" href="' + esc(watch.getAttribute('href')) + '" target="_blank" rel="noopener">Watch Live</a>' : '') +
      '<a class="btn btn--outline" href="' + esc(giveHref) + '">Give</a></div>';
    document.body.appendChild(sheet);
    toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-controls', 'mobile-menu');
    const closeBtn = sheet.querySelector('.msheet__close');
    function setOpen(open) {
      sheet.hidden = !open;
      document.documentElement.classList.toggle('msheet-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) closeBtn.focus(); else toggle.focus();
    }
    toggle.addEventListener('click', () => setOpen(true));
    closeBtn.addEventListener('click', () => setOpen(false));
    sheet.addEventListener('click', (e) => {
      const head = e.target.closest('.msheet__head');
      if (head) {
        const g = head.parentElement, open = !g.classList.contains('is-open');
        g.classList.toggle('is-open', open); head.setAttribute('aria-expanded', String(open));
        g.querySelector('.msheet__sub').hidden = !open; return;
      }
      if (e.target.closest('a')) setOpen(false);
    });
    sheet.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key !== 'Tab') return;
      const f = Array.from(sheet.querySelectorAll('a[href], button')).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    window.addEventListener('resize', () => { if (!sheet.hidden && window.innerWidth > 980) setOpen(false); });
  }

  // Worship playlist — a small player in the bottom-right corner of every page.
  // Icon: "Music" by Chondon Backla, Noun Project. Colours: Sanzo Wada combination #60.
  // The Spotify player loads only when someone opens it.
  (function initPlaylist() {
    const ID = '4kjlZFnKCfyGbl2cTOo7CE';
    const wrap = document.createElement('div');
    wrap.className = 'wplayer';
    wrap.innerHTML =
      '<div class="wplayer__panel" id="wplayer-panel" role="dialog" aria-label="Worship playlist" hidden>' +
        '<div class="wplayer__head"><span class="wplayer__title">Worship playlist</span>' +
        '<a class="wplayer__open" href="https://open.spotify.com/playlist/' + ID + '" target="_blank" rel="noopener">Open in Spotify</a>' +
        '<button class="wplayer__close" type="button" aria-label="Close playlist"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
        '<div class="wplayer__frame"></div>' +
      '</div>' +
      '<button class="wplayer__launch" type="button" aria-expanded="false" aria-controls="wplayer-panel">' +
        '<svg class="wplayer__icon" aria-hidden="true" width="22" height="22" viewBox="18 12 66 76" fill="currentColor"><path d="m79 15.078c-0.6875-0.45703-1.5625-0.54688-2.3281-0.23828l-34.91 14.16c-0.94531 0.38281-1.5625 1.3008-1.5625 2.3203v31.32c-4.6797-3.5508-11.191-3.4102-15.711 0.34375-4.5195 3.75-5.8594 10.125-3.2344 15.379 2.6289 5.2539 8.5312 8.0078 14.246 6.6406 5.7109-1.3672 9.7344-6.4883 9.6992-12.363v-39.641l29.91-12.102v34.281c-2.1914-1.6914-4.8789-2.6094-7.6484-2.6094-4.9609 0-9.4609 2.8984-11.516 7.4102-2.0586 4.5117-1.2891 9.8125 1.9648 13.555 3.25 3.7422 8.3906 5.2422 13.145 3.8359 4.7539-1.4062 8.2539-5.4609 8.9453-10.371 0.082031-0.25 0.12891-0.50781 0.12891-0.76953v-49c0.019532-0.86328-0.40625-1.6758-1.1289-2.1523zm-46.461 65.273c-3.0977 0-5.8906-1.8672-7.0742-4.7305-1.1875-2.8633-0.53125-6.1562 1.6602-8.3477 2.1875-2.1914 5.4844-2.8477 8.3477-1.6602 2.8594 1.1836 4.7266 3.9805 4.7266 7.0781 0 4.2305-3.4297 7.6602-7.6602 7.6602zm34.922-7.4688v-0.003906c-3.1016 0.003906-5.8984-1.8594-7.0859-4.7227s-0.53516-6.1602 1.6602-8.3516c2.1914-2.1914 5.4883-2.8477 8.3516-1.6602s4.7266 3.9844 4.7227 7.0859c-0.003906 4.2227-3.4258 7.6445-7.6484 7.6484z"/></svg>' +
        '<span>Worship playlist</span></button>';
    document.body.appendChild(wrap);
    const panel = wrap.querySelector('.wplayer__panel');
    const launch = wrap.querySelector('.wplayer__launch');
    const frame = wrap.querySelector('.wplayer__frame');
    function setOpen(open) {
      if (open && !frame.firstChild) {
        frame.innerHTML = '<iframe title="Kornerstone worship playlist on Spotify" src="https://open.spotify.com/embed/playlist/' + ID +
          '?utm_source=generator&theme=0" width="100%" height="352" frameborder="0" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>';
      }
      panel.hidden = !open; wrap.classList.toggle('is-open', open);
      launch.setAttribute('aria-expanded', String(open));
      if (!open) launch.focus();
    }
    launch.addEventListener('click', () => setOpen(panel.hidden));
    wrap.querySelector('.wplayer__close').addEventListener('click', () => setOpen(false));
    panel.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
  })();

  // Scroll reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('in'));
  }

  // FAQ accordion
  document.querySelectorAll('.faq-q').forEach((q) => {
    q.addEventListener('click', () => {
      const item = q.closest('.faq-item');
      const ans = item.querySelector('.faq-a');
      const isOpen = item.classList.contains('open');
      // close siblings
      const parent = item.parentElement;
      parent.querySelectorAll('.faq-item.open').forEach((other) => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-a').style.maxHeight = null;
        }
      });
      item.classList.toggle('open', !isOpen);
      ans.style.maxHeight = isOpen ? null : ans.scrollHeight + 'px';
    });
  });

  // Booking / contact form (demo handler — no backend)
  // Real form submissions via FormSubmit AJAX. Any form marked with
  // data-formsubmit posts to its `action` URL (FormSubmit ajax endpoint),
  // shows an inline success/error message, and resets on success. Falls back
  // to a normal POST + redirect if JS fails.
  document.querySelectorAll('form[data-formsubmit]').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('[type="submit"]');
      const btnOriginal = btn ? btn.textContent : '';
      const note = form.querySelector('.form-result') || (() => {
        const n = document.createElement('p');
        n.className = 'form-note form-result';
        n.setAttribute('role', 'status');
        n.setAttribute('aria-live', 'polite');
        form.appendChild(n);
        return n;
      })();
      note.textContent = '';
      if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      try {
        const resp = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!resp.ok) throw new Error('Server rejected submission');
        note.textContent = form.dataset.success || 'Thank you. Your message has been received.';
        note.style.color = 'var(--gold-soft)';
        if (btn) { btn.textContent = 'Sent ✓'; }
        form.reset();
      } catch (err) {
        note.textContent = 'Something went wrong. Please try again, or email kstone@kstonecc.org directly.';
        note.style.color = '#e74c3c';
        if (btn) { btn.disabled = false; btn.textContent = btnOriginal; }
      }
    });
  });

  // Hero atmosphere — a tranquil, prophetic light layer designed to give the
  // GOD effect: slow drifting light particles (dust motes in a sunbeam), a
  // soft vertical light beam descending from above, and a gentle radial pulse
  // that breathes at ~15s intervals. Blue palette, respects prefers-reduced-motion.
  // Also applies a subtle scroll parallax to the hero photo for 3D depth.
  const heroCanvas = document.getElementById('heroFx');
  if (heroCanvas && heroCanvas.getContext) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ctx = heroCanvas.getContext('2d');
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = null, t = 0;

    // Colour palette — matches Awaken brand (Heavenly Sky + Graceful Blue) with pure white for highlights.
    const BLUE   = '35,95,223';   // #235FDF
    const SKY    = '96,157,201';  // #609DC9
    const WHITE  = '255,255,255';

    function resize() {
      const r = heroCanvas.getBoundingClientRect();
      W = r.width; H = r.height;
      heroCanvas.width  = Math.floor(W * dpr);
      heroCanvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function seed() {
      // No particles — a close relationship with God through prayer is best
      // represented by stillness and light, not decorative motion.
    }

    function frame() {
      t += 1;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      // 1. Wide radial glow (breathing) — centered slightly above the middle.
      const pulse = 0.55 + 0.25 * Math.sin(t * 0.0025); // very slow breath
      const glow = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, Math.max(W, H) * 0.75);
      glow.addColorStop(0.0, 'rgba(' + SKY + ',' + (0.18 * pulse) + ')');
      glow.addColorStop(0.5, 'rgba(' + BLUE + ',' + (0.05 * pulse) + ')');
      glow.addColorStop(1.0, 'rgba(' + BLUE + ',0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);

      // 2. Volumetric light beam descending from above (God-light).
      const beamSway = Math.sin(t * 0.001) * 24;
      const cx = W * 0.68 + beamSway; // beam centre — right of subject
      const beamW = Math.max(180, W * 0.28);
      const beam = ctx.createLinearGradient(cx, 0, cx + beamW * 0.15, H);
      beam.addColorStop(0.0, 'rgba(' + WHITE + ',0.14)');
      beam.addColorStop(0.35, 'rgba(' + SKY + ',0.08)');
      beam.addColorStop(1.0, 'rgba(' + BLUE + ',0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(cx - beamW * 0.15, 0);
      ctx.lineTo(cx + beamW * 0.15, 0);
      ctx.lineTo(cx + beamW * 0.9,  H);
      ctx.lineTo(cx - beamW * 0.9,  H);
      ctx.closePath();
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      raf = requestAnimationFrame(frame);
    }

    resize();
    window.addEventListener('resize', () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      resize();
    }, { passive: true });

    if (reduce) {
      // Draw a single static composed frame (still atmospheric, but no motion).
      frame();
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    } else {
      frame();
      // Pause the animation when the tab isn't visible to save battery.
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = null; } }
        else if (!raf) { frame(); }
      });
    }

    // 4. Very subtle scroll parallax on the hero photo — the image shifts up
    //    at ~30% of scroll speed, giving a sense of depth without dizziness.
    const heroBg = heroCanvas.parentElement;
    const heroImg = heroBg && heroBg.querySelector('img');
    if (heroImg && !reduce) {
      let ticking = false;
      const onScroll = () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          const y = Math.min(400, window.scrollY);
          heroImg.style.transform = 'translate3d(0, ' + (y * 0.18) + 'px, 0) scale(1.05)';
          heroCanvas.style.transform = 'translate3d(0, ' + (y * 0.10) + 'px, 0)';
          ticking = false;
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  // Scripture word-by-word reveal — split blockquotes into staggered words
  document.querySelectorAll('.scripture blockquote').forEach((bq) => {
    const words = bq.textContent.trim().split(/\s+/);
    bq.textContent = '';
    words.forEach((w, i) => {
      const span = document.createElement('span');
      span.className = 'word';
      span.textContent = w + ' ';
      span.style.transitionDelay = (i * 0.05).toFixed(2) + 's';
      bq.appendChild(span);
    });
  });

  // Footer year
  const yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();

  // Timezone-aware meeting times.
  // Any element carrying data-tz-start="HH:MM" and data-tz-zone="IANA" will be rewritten
  // on page load to the visitor's local time with the local timezone abbreviation.
  // Optional data-tz-end="HH:MM" formats a range. Optional data-tz-days preserves
  // day-shift detection (rare — e.g. Fri 12:00 AM WAT = Thu PM in Americas).
  (function convertAllTimes() {
    if (typeof Intl === 'undefined' || !Intl.DateTimeFormat) return;

    function getTzOffsetMinutes(tz, date) {
      try {
        const dtf = new Intl.DateTimeFormat('en-US', {
          timeZone: tz, hourCycle: 'h23',
          year: 'numeric', month: '2-digit', day: '2-digit',
          hour: '2-digit', minute: '2-digit', second: '2-digit',
        });
        const parts = {};
        dtf.formatToParts(date).forEach((p) => { parts[p.type] = p.value; });
        const tzWallMs = Date.UTC(
          +parts.year, +parts.month - 1, +parts.day,
          +parts.hour, +parts.minute, +parts.second
        );
        return (tzWallMs - date.getTime()) / 60000;
      } catch (e) { return 0; }
    }

    // Convert HH:MM in sourceTz -> Date object (UTC epoch representing that wall time today)
    function toUtcDate(hhmm, sourceTz) {
      const parts = hhmm.split(':').map(Number);
      const h = parts[0], m = parts[1] || 0;
      if (isNaN(h) || isNaN(m)) return null;
      const now = new Date();
      // Naive UTC assuming the source wall time IS UTC
      const naive = new Date(Date.UTC(
        now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h, m, 0
      ));
      const offset = getTzOffsetMinutes(sourceTz, naive);
      return new Date(naive.getTime() - offset * 60000);
    }

    function formatLocal(d, includeTz) {
      const opts = { hour: 'numeric', minute: '2-digit', hour12: true };
      if (includeTz) opts.timeZoneName = 'short';
      return new Intl.DateTimeFormat(undefined, opts).format(d);
    }

    document.querySelectorAll('[data-tz-start]').forEach((el) => {
      const start = el.getAttribute('data-tz-start');
      const end = el.getAttribute('data-tz-end');
      const zone = el.getAttribute('data-tz-zone') || 'Africa/Lagos';
      const startDate = toUtcDate(start, zone);
      if (!startDate) return;
      let text;
      if (end) {
        const endDate = toUtcDate(end, zone);
        if (endDate && endDate < startDate) {
          // overnight range: end is next day
          endDate.setDate(endDate.getDate() + 1);
        }
        text = formatLocal(startDate, false) + '–' + formatLocal(endDate, true);
      } else {
        text = formatLocal(startDate, true);
      }
      // Some formatters emit "AM" / "PM" with narrow no-break space; normalize
      text = text.replace(/ /g, ' ');
      el.textContent = text;
    });
  })();

  // Event countdown — any [data-event-target] section with a target ISO datetime
  // ticks every second showing Days/Hours/Minutes/Seconds until start. After the
  // event has ended (start + data-event-end-offset-hours, default 3), the whole
  // section hides itself so the homepage stays clean without manual removal.
  (function initEventCountdown() {
    document.querySelectorAll('[data-event-target]').forEach((section) => {
      const targetAttr = section.getAttribute('data-event-target');
      const target = new Date(targetAttr).getTime();
      if (isNaN(target)) return;
      const endOffsetHrs = parseFloat(section.getAttribute('data-event-end-offset-hours') || '3');
      const endTime = target + endOffsetHrs * 3600000;
      const parts = {
        days: section.querySelector('[data-ec="days"]'),
        hours: section.querySelector('[data-ec="hours"]'),
        minutes: section.querySelector('[data-ec="minutes"]'),
        seconds: section.querySelector('[data-ec="seconds"]'),
      };
      const countdownEl = section.querySelector('.ec-countdown');
      let timer = null;
      function pad(n) { return String(n).padStart(2, '0'); }
      function tick() {
        const now = Date.now();
        if (now >= endTime) {
          section.setAttribute('hidden', '');
          if (timer) { clearInterval(timer); timer = null; }
          return;
        }
        const diff = target - now;
        if (diff <= 0) {
          if (countdownEl && !countdownEl.querySelector('.ec-live')) {
            countdownEl.innerHTML = '<span class="ec-live">Happening now</span>';
          }
          return;
        }
        const days = Math.floor(diff / 86400000);
        const hours = Math.floor((diff / 3600000) % 24);
        const mins = Math.floor((diff / 60000) % 60);
        const secs = Math.floor((diff / 1000) % 60);
        if (parts.days) parts.days.textContent = String(days);
        if (parts.hours) parts.hours.textContent = pad(hours);
        if (parts.minutes) parts.minutes.textContent = pad(mins);
        if (parts.seconds) parts.seconds.textContent = pad(secs);
      }
      tick();
      timer = setInterval(tick, 1000);
    });
  })();

  // Upcoming events — each [data-event-end] card hides itself once its event is
  // over, the first remaining card in a [data-upcoming] list becomes "Next up",
  // and the empty message shows when nothing is left. Homepage countdown bands
  // show one at a time: only the next event that hasn't ended.
  (function initUpcoming() {
    const now = Date.now();
    document.querySelectorAll('[data-upcoming]').forEach((list) => {
      const cards = Array.from(list.querySelectorAll('[data-event-end]'));
      let first = true;
      cards.forEach((card) => {
        const end = new Date(card.getAttribute('data-event-end')).getTime();
        const over = !isNaN(end) && now >= end;
        if (over) { card.setAttribute('hidden', ''); card.classList.remove('up-card--next'); return; }
        const badge = card.querySelector('.up-next');
        if (first && list.hasAttribute('data-feature-next')) {
          card.classList.add('up-card--next');
          if (badge) badge.hidden = false;
        } else {
          card.classList.remove('up-card--next');
          if (badge) badge.hidden = true;
        }
        first = false;
      });
      const scope = list.closest('[data-upcoming-scope]') || list.parentElement;
      const empty = scope && scope.querySelector('.up-empty');
      if (empty) empty.hidden = !first;
      if (first && list.hasAttribute('data-hide-when-empty') && scope) scope.setAttribute('hidden', '');
    });
    // Past events: a card waiting for its event to finish appears once it has
    document.querySelectorAll('[data-show-after]').forEach((card) => {
      const end = new Date(card.getAttribute('data-show-after')).getTime();
      if (!isNaN(end) && now >= end) card.hidden = false;
    });
    const bands = Array.from(document.querySelectorAll('.event-countdown[data-event-target]'));
    let shown = false;
    bands.forEach((band) => {
      const start = new Date(band.getAttribute('data-event-target')).getTime();
      const end = start + parseFloat(band.getAttribute('data-event-end-offset-hours') || '3') * 3600000;
      if (shown || now >= end) band.setAttribute('hidden', '');
      else shown = true;
    });
  })();

  // Presence — fine motes of light drifting up through the hero's beam.
  // Stops when the visitor pauses motion, the tab is hidden or the hero is
  // off screen; draws one still frame when reduced motion is requested.
  (function initPresence() {
    const hero = document.querySelector('.hero');
    const canvas = hero && hero.querySelector('.hero__motes');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const btn = hero.querySelector('.hero__motion');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const glow = (getComputedStyle(document.documentElement).getPropertyValue('--glow-rgb').trim() || '214 230 255').split(/\s+/).join(',');
    let w = 0, h = 0, dpr = 1, motes = [], raf = 0, visible = true, paused = false, last = 0;
    function beamX(y) { // centre line of the beam: falls from upper right toward the figure
      const narrow = w < 900;
      const top = w * (narrow ? 0.62 : 0.66), slope = narrow ? -0.18 : -0.28;
      return top + y * slope;
    }
    function spawn(anyY) {
      const y = anyY ? Math.random() * h : h + 10;
      const spread = (0.05 + 0.13 * (y / h)) * w;
      return { x: beamX(y) + (Math.random() - 0.5) * 2 * spread, y, r: 0.5 + Math.random() * 1.6,
        vy: 6 + Math.random() * 14, vx: (Math.random() - 0.5) * 6, ph: Math.random() * Math.PI * 2, tw: 0.6 + Math.random() * 1.4 };
    }
    function size() {
      const r = hero.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2); w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(90, Math.max(36, w / 16)));
      motes = Array.from({ length: n }, () => spawn(true));
    }
    function draw(t, dt) {
      ctx.clearRect(0, 0, w, h);
      for (const m of motes) {
        m.y -= m.vy * dt; m.x += (m.vx + Math.sin(t / 2400 + m.ph) * 4) * dt;
        if (m.y < -10) Object.assign(m, spawn(false));
        const off = Math.abs(m.x - beamX(m.y)) / ((0.05 + 0.13 * (m.y / h)) * w + 1);
        const inBeam = Math.max(0, 1 - off);
        const a = inBeam * (0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t / 1000 * m.tw + m.ph))) * Math.min(1, t / 2500);
        if (a < 0.02) continue;
        ctx.beginPath(); ctx.fillStyle = 'rgba(' + glow + ',' + a.toFixed(3) + ')';
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2); ctx.fill();
      }
    }
    let t0 = 0;
    function frame(now) {
      if (!t0) t0 = now;
      const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
      draw(now - t0, dt);
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      const run = visible && !paused && !reduce.matches && !document.hidden;
      if (run && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (reduce.matches) draw(4000, 0);
    }
    size();
    window.addEventListener('resize', () => { size(); sync(); });
    document.addEventListener('visibilitychange', sync);
    if (reduce.addEventListener) reduce.addEventListener('change', sync);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((es) => { visible = es[0].isIntersecting; sync(); }).observe(hero);
    }
    if (btn) btn.addEventListener('click', () => {
      paused = !paused;
      hero.classList.toggle('is-still', paused);
      btn.setAttribute('aria-pressed', String(paused));
      btn.textContent = paused ? 'Play motion' : 'Pause motion';
      sync();
    });
    sync();
  })();

  // "This Week at Kornerstone" — auto-update dates + today marker from local calendar
  // Week runs Monday → Sunday (ISO). JS getDay(): 0=Sun...6=Sat, so we shift Sunday to 7.
  // The "· Today" suffix is CSS pseudo-content (see styles.css), so this JS only
  // has to toggle .today; it does NOT touch time text (that's owned by the
  // timezone converter above).
  (function updateThisWeek() {
    const cards = document.querySelectorAll('.weekgrid .daycard[data-day]');
    if (!cards.length) return;
    const now = new Date();
    const isoDay = (d) => (d === 0 ? 7 : d);
    const todayIso = isoDay(now.getDay());
    cards.forEach((card) => {
      const cardDow = parseInt(card.dataset.day, 10);
      if (isNaN(cardDow)) return;
      const cardIso = isoDay(cardDow);
      const cardDate = new Date(now);
      cardDate.setDate(now.getDate() + (cardIso - todayIso));
      const numEl = card.querySelector('.dnum');
      if (numEl) numEl.textContent = cardDate.getDate();
      card.classList.toggle('today', cardIso === todayIso);
    });
  })();
})();
