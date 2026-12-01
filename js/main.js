/* Спільна логіка всіх сторінок: меню, відмальовування контенту з config.js, лічильник, лайтбокс, сюрприз. */
(function () {
  const S = window.SITE;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const page = document.body.dataset.page;

  const PAGES = [
    { f: 'index.html',    k: 'index',    t: 'Головна' },
    { f: 'story.html',    k: 'story',    t: 'Наша історія' },
    { f: 'gallery.html',  k: 'gallery',  t: 'Фото' },
    { f: 'reasons.html',  k: 'reasons',  t: 'Причини' },
    { f: 'letter.html',   k: 'letter',   t: 'Лист' },
    { f: 'surprise.html', k: 'surprise', t: 'Сюрприз' }
  ];
  const idx = PAGES.findIndex(p => p.k === page);
  document.title = (idx > 0 ? PAGES[idx].t + ' · ' : '') + S.names[0] + ' ♥ ' + S.names[1];

  const heart = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2 0 3.5 1.1 5.4 3.2 1.9-2.1 3.4-3.2 5.4-3.2 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>';

  /* Фото з рамкою-заглушкою, якщо файл не знайдено */
  const photo = (src, ratio, alt) => `
    <div class="ph" style="aspect-ratio:${ratio}">
      <div class="empty">${heart}<span>Додай фото<small>${esc(src || '')}</small></span></div>
      ${src ? `<img src="${esc(src)}" alt="${esc(alt || '')}" loading="lazy" onerror="this.remove()">` : ''}
    </div>`;

  const head = o => `
    <div class="head rv">
      <p class="script">${esc(o.kicker || '')}</p>
      <h2 class="title">${esc(o.title || '')}</h2>
      ${o.lead ? `<p class="lead">${esc(o.lead)}</p>` : ''}
    </div>`;

  /* ---------- Верхнє меню ---------- */
  const nav = document.createElement('nav');
  nav.className = 'nav';
  nav.innerHTML = `
    <a class="brand" href="index.html">${esc(S.names[0])} <span>♥</span> ${esc(S.names[1])}</a>
    <div class="links">
      ${PAGES.slice(1).map(p => `<a href="${p.f}"${p.k === page ? ' class="on" aria-current="page"' : ''}>${p.t}</a>`).join('')}
    </div>`;
  document.body.prepend(nav);

  /* ---------- Сторінки ---------- */
  const R = {
    index() {
      const h = S.hero;
      const cards = PAGES.slice(1).map((p, i) => `
        <a class="mcard rv" href="${p.f}">
          <span class="n">${String(i + 1).padStart(2, '0')}</span>
          <h3>${p.t}</h3>
          <p>${esc(S.menu[p.k] || '')}</p>
          <span class="go">відкрити →</span>
        </a>`).join('');
      return `
      <header class="hero"><div class="wrap">
        <p class="script">${esc(h.kicker)}</p>
        <h1 class="names"><span class="nm">${esc(S.names[0])}</span><span class="amp" aria-hidden="true">♥</span><span class="nm">${esc(S.names[1])}</span></h1>
        <p class="sub">${esc(h.sub)}</p>
        <div class="counter" aria-label="Скільки ми разом">
          <div class="cbox"><b id="cd">0</b><span>днів</span></div>
          <div class="cbox"><b id="ch">0</b><span>годин</span></div>
          <div class="cbox"><b id="cm">0</b><span>хвилин</span></div>
          <div class="cbox"><b id="cs">0</b><span>секунд</span></div>
        </div>
        <p class="since">${esc(h.sinceLabel)} <strong id="sinceTxt"></strong></p>
      </div></header>
      <section><div class="wrap"><div class="menu">${cards}</div></div></section>`;
    },

    story() {
      const s = S.story;
      return `<section><div class="wrap">${head(s)}
        <div class="tl">
          ${s.items.map(it => `
          <article class="ti rv">
            <div class="ti-photo"><div class="frame">${photo(it.photo, '4/3', it.title)}</div></div>
            <div>
              <div class="ti-date">${esc(it.date)}</div>
              <h3>${esc(it.title)}</h3>
              <p>${esc(it.text)}</p>
            </div>
          </article>`).join('')}
        </div></div></section>`;
    },

    gallery() {
      const g = S.gallery, rot = ['-3deg', '2deg', '-1.5deg', '3deg', '-2.5deg', '1.5deg'];
      return `<section><div class="wrap">${head(g)}
        <div class="gal">
          ${g.items.map((it, i) => `
          <figure class="pol rv" style="--r:${rot[i % 6]}">
            ${photo(it.photo, i % 3 === 1 ? '4/5' : '1/1', it.caption)}
            <figcaption>${esc(it.caption)}</figcaption>
          </figure>`).join('')}
        </div></div></section>`;
    },

    reasons() {
      const r = S.reasons;
      return `<section><div class="wrap">${head(r)}
        <div class="reasons">
          ${r.items.map((it, i) => `
          <div class="rc rv">
            <div class="n">${String(i + 1).padStart(2, '0')}</div>
            <h3>${esc(it[0])}</h3>
            <p>${esc(it[1])}</p>
          </div>`).join('')}
        </div></div></section>`;
    },

    letter() {
      const l = S.letter;
      return `<section><div class="wrap">${head(l)}
        <div class="letter">
          <div class="paper rv">
            <p class="greet">${esc(l.greet)}</p>
            <p class="body">${esc(l.body)}</p>
            <p class="sign">${esc(l.sign)}</p>
            <div class="seal" aria-hidden="true">♥</div>
          </div>
          <div class="arch rv">${photo(l.photo, '3/4', 'Ми')}</div>
        </div></div></section>`;
    },

    surprise() {
      const f = S.surprise;
      return `<section class="final"><div class="wrap">
        <div class="fcard">
          <p class="script">${esc(f.kicker)}</p>
          <p class="q">${esc(f.question)}</p>
          <div class="btns">
            <button class="btn yes" id="yes" type="button">${esc(f.yes)}</button>
            <button class="btn no" id="no" type="button">${esc(f.no[0])}</button>
          </div>
        </div></div></section>`;
    }
  };

  const app = document.createElement('main');
  app.id = 'app';
  app.innerHTML = R[page] ? R[page]() : '';
  nav.after(app);

  /* ---------- Низ сторінки ---------- */
  const next = PAGES[idx + 1];
  const foot = document.createElement('footer');
  foot.innerHTML = `<div class="wrap">
    ${next ? `<a class="next" href="${next.f}">Далі: ${next.t} →</a>` : `<a class="next" href="index.html">↺ Почати спочатку</a>`}
    <p class="script">${esc(S.footer)} ♥</p></div>`;
  document.body.appendChild(foot);

  /* ---------- Поява блоків при прокрутці (тільки зсув, контент видно завжди) ---------- */
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(x => {
        if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
      }), { threshold: .12 })
    : null;
  document.querySelectorAll('.rv').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  /* ---------- Лічильник ---------- */
  if ($('#cd')) {
    const st = new Date(S.start);
    const tick = () => {
      let d = Date.now() - st.getTime();
      if (isNaN(d) || d < 0) d = 0;
      const s = Math.floor(d / 1000);
      $('#cd').textContent = Math.floor(s / 86400);
      $('#ch').textContent = Math.floor(s % 86400 / 3600);
      $('#cm').textContent = Math.floor(s % 3600 / 60);
      $('#cs').textContent = s % 60;
    };
    $('#sinceTxt').textContent = isNaN(st) ? '' : st.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long', year: 'numeric' });
    tick(); setInterval(tick, 1000);
  }

  /* ---------- Лайтбокс для фото ---------- */
  const lb = document.createElement('div');
  lb.id = 'lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-label', 'Фото');
  lb.innerHTML = '<img alt="">';
  document.body.appendChild(lb);
  document.addEventListener('click', e => {
    const ph = e.target.closest('.ph');
    const img = ph && ph.querySelector('img');
    if (img) { $('img', lb).src = img.src; lb.classList.add('open'); }
    else if (e.target.closest('#lb')) lb.classList.remove('open');
  });

  /* ---------- Сюрприз ---------- */
  const yes = $('#yes'), no = $('#no');
  if (yes && no) {
    const f = S.surprise;
    const ans = document.createElement('div');
    ans.id = 'ans'; ans.setAttribute('role', 'dialog');
    ans.innerHTML = `<div><div class="big">♥</div><h2>${esc(f.answerTitle)}</h2><p>${esc(f.answerText)}</p><button class="pill" id="ansClose" type="button">Закрити</button></div>`;
    document.body.appendChild(ans);
    ans.addEventListener('click', e => { if (e.target === ans || e.target.id === 'ansClose') ans.classList.remove('open'); });

    let tries = 0;
    const dodge = e => {
      e.preventDefault(); tries++;
      no.classList.add('fly');
      const w = no.offsetWidth, h = no.offsetHeight;
      no.style.left = (10 + Math.random() * Math.max(10, innerWidth - w - 20)) + 'px';
      no.style.top = (80 + Math.random() * Math.max(10, innerHeight - h - 110)) + 'px';
      no.textContent = f.no[tries % f.no.length];
      yes.style.transform = `scale(${Math.min(1.7, 1 + tries * .09)})`;
    };
    no.addEventListener('pointerenter', dodge);
    no.addEventListener('pointerdown', dodge);
    no.addEventListener('click', dodge);
    yes.addEventListener('click', () => {
      ans.classList.add('open');
      const end = Date.now() + 3500;
      (function rain() {
        if (window.FX) for (let i = 0; i < 3; i++) FX.burst(Math.random() * innerWidth, innerHeight * (.15 + Math.random() * .5), 6, 1.4);
        if (Date.now() < end) setTimeout(rain, 160);
      })();
    });
  }

  addEventListener('keydown', e => {
    if (e.key === 'Escape') { lb.classList.remove('open'); const a = $('#ans'); if (a) a.classList.remove('open'); }
  });
})();
