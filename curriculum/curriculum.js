// ============================================================
// PERSONAL CURRICULUM — notebooks, subjects, colours
// Each subject's page content lives in curriculum/<notebook>/<slug>.md
// `tab` is the short label on the notebook tab (defaults to `name`).
// ============================================================
const NOTEBOOKS = {
  humanities: {
    title: 'Humanities',
    cover: { base: '#f5a538', left: '#f9c6ef', right: '#ffc83a' },
    subjects: [
      { slug: 'history', name: 'History' },
      { slug: 'chinese-history', name: 'Chinese History' },
      { slug: 'literature', name: 'Literature' },
      { slug: 'philosophy', name: 'Philosophy' },
      { slug: 'languages', name: 'Languages' },
      { slug: 'art-history', name: 'Art History' },
      { slug: 'geography', name: 'Geography' },
    ],
  },
  sciences: {
    title: 'Sciences',
    cover: { base: '#2bbf8a', left: '#29d4ff', right: '#ffe08a' },
    subjects: [
      { slug: 'biology', name: 'Biology' },
      { slug: 'marine-biology', name: 'Marine Biology' },
      { slug: 'chemistry', name: 'Chemistry' },
      { slug: 'physics', name: 'Physics' },
      { slug: 'ecology', name: 'Ecology' },
      { slug: 'astronomy', name: 'Astronomy' },
      { slug: 'math', name: 'Math' },
    ],
  },
  practical: {
    title: 'Practical & Creative Studies',
    cover: { base: '#e3548e', left: '#e86cf0', right: '#ffa58a' },
    subjects: [
      { slug: 'music', name: 'Music' },
      { slug: 'visual-arts', name: 'Visual Arts' },
      { slug: 'creative-writing', name: 'Creative Writing' },
      { slug: 'dance', name: 'Dancing', tab: 'Dance' },
      { slug: 'cooking', name: 'Cooking' },
      { slug: 'design', name: 'Design' },
      { slug: 'crafts', name: 'Crafts' },
      { slug: 'physical-ed', name: 'Physical Ed.', tab: 'P.E.' },
      { slug: 'mental-health', name: 'Mental Health' },
    ],
  },
};

// ============================================================
// CURRENT CURRICULUM PERIOD — shown at the top of curriculum.html.
// Each entry is [notebook, subject slug]; change these each period.
// ============================================================
const CURRENT = {
  period: 'Dec 1 – Dec 31 2026',
  subjects: [
    ['humanities', 'chinese-history'],
    ['sciences', 'marine-biology'],
    ['practical', 'creative-writing'],
  ],
};

// Tab colours, used in order (they repeat if a notebook has more subjects).
const TAB_COLORS = ['#ffc4dc', '#e6c4fa', '#b3aefc', '#ffc05a', '#e8ecaa', '#b8e68c', '#94cce4', '#90aee6'];

const coverVars = (c) => `--base:${c.base};--left:${c.left};--right:${c.right};`;
const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---------- curriculum.html: this period's subjects ----------
function renderCurrent(labelEl, listEl) {
  labelEl.textContent = `Current Subjects: ${CURRENT.period}`;
  listEl.innerHTML = CURRENT.subjects.map(([key, slug]) => {
    const nb = NOTEBOOKS[key], s = nb.subjects.find(x => x.slug === slug);
    return `<a class="current-subject" href="curriculum/${key}/#${slug}" style="${coverVars(nb.cover)}">${esc(s.name)}</a>`;
  }).join('');
}

// ---------- curriculum.html: the three notebook covers ----------
function renderCovers(el) {
  el.innerHTML = Object.entries(NOTEBOOKS).map(([key, nb]) => `
    <div class="cover-wrap">
      <a class="cover" href="curriculum/${key}/" style="${coverVars(nb.cover)}">
        <span class="cover-title">${esc(nb.title)}</span>
      </a>
      <ul class="cover-pop">
        ${nb.subjects.map(s => `<li><a href="curriculum/${key}/#${s.slug}">${esc(s.name)}</a></li>`).join('')}
      </ul>
    </div>`).join('');
}

// ---------- curriculum/<notebook>/: open notebook, two-page spread ----------
// Right: the current page, with tabs for it and every later page sticking out of its edge.
// Left: the back of the page you just turned (or the inside cover on the first page),
//       with tabs for the turned pages sticking out the other way.
const NOTHING_YET = '<p class="empty">Nothing here yet!</p>';

// A subject file that is still just the starter template (title, "Desired Study Areas", "### Topic", "- ").
function isStub(md) {
  return !md.replace(/^#\s.*$/m, '').replace(/^Desired Study Areas\s*$/m, '')
            .replace(/^###\s*Topic\s*$/m, '').replace(/^-\s*$/gm, '').trim();
}

function renderNotebook(key) {
  const nb = NOTEBOOKS[key], subjects = nb.subjects, n = subjects.length;
  document.title = nb.title;
  document.getElementById('nb-title').textContent = nb.title;

  const book = document.getElementById('notebook');
  book.setAttribute('style', coverVars(nb.cover));
  book.innerHTML = `
    <nav class="tab-row" aria-label="Subjects"></nav>
    <div class="nb-left empty"><div class="sheet"><div class="ghost"></div></div></div>
    <div class="nb-binding"></div>
    <div class="nb-right"><article class="paper sheet" id="page"></article></div>`;
  const left = book.querySelector('.nb-left'), leftSheet = left.querySelector('.sheet');
  const right = book.querySelector('.nb-right'), page = document.getElementById('page');
  const ghost = book.querySelector('.ghost'), row = book.querySelector('.tab-row');
  book.parentNode.insertBefore(row, book);              // phone tabs sit above the notebook
  page.style.minHeight = `${Math.max(900, 40 + n * 94 + 60)}px`;

  // Full path, not just "#slug": the pages have <base href="/lizsphere/">, so a bare "#slug"
  // would resolve to /lizsphere/#slug (the homepage).
  const here = (s) => `curriculum/${key}/#${s.slug}`;
  const tabColor = (i) => TAB_COLORS[i % TAB_COLORS.length];
  const label = (s) => esc(s.tab || s.name);
  const cache = new Map();
  let current = -2;                                    // -2 = nothing shown yet, -1 = blank page

  // Stacked paper edges: one thin offset layer per page underneath.
  function stack(count, dir) {
    const layers = [];
    for (let k = 1; k <= Math.min(count, 10); k++)
      layers.push(`${dir * k * 4}px ${k * 2}px 0 -1px ${k % 2 ? '#e6dfd9' : '#f6f1ec'}`);
    layers.push('0 2px 6px rgba(0,0,0,.15)');
    return layers.join(', ');
  }

  function layout(idx) {
    // tabs
    right.querySelectorAll('.tab').forEach(t => t.remove());
    left.querySelectorAll('.tab').forEach(t => t.remove());
    subjects.forEach((s, i) => {
      const a = document.createElement('a');
      a.className = 'tab' + (i === idx ? ' active' : '');
      a.href = here(s);
      a.dataset.i = i;
      a.innerHTML = label(s);
      const depth = i >= idx ? i - idx : idx - 1 - i;
      const deepest = i >= idx ? n - 1 - idx : idx - 1;
      a.style.cssText = `--tab:${tabColor(i)};--i:${i};--d:${depth};--m:${deepest}`;
      (i >= idx ? right : left).appendChild(a);
    });
    row.innerHTML = subjects.map((s, i) =>
      `<a href="${here(s)}" class="${i === idx ? 'active' : ''}" style="--tab:${tabColor(i)}">${label(s)}</a>`).join('');
    // paper stacks + the turned page
    page.style.setProperty('--stack', stack(n - 1 - idx, 1));
    leftSide(idx);
  }

  // The left page: the back of the page before idx (or the inside cover).
  function leftSide(idx) {
    leftSheet.style.setProperty('--stack', stack(idx - 1, -1));
    left.classList.toggle('empty', idx <= 0);
    ghost.textContent = idx > 0 ? subjects[idx - 1].name : '';
  }

  async function content(s) {
    if (!cache.has(s.slug)) {
      try {
        const res = await fetch(`curriculum/${key}/${s.slug}.md`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(res.status);
        const md = await res.text();
        cache.set(s.slug, isStub(md) ? `<h1>${esc(s.name)}</h1>${NOTHING_YET}` : marked.parse(md));
      } catch {
        cache.set(s.slug, `<h1>${esc(s.name)}</h1>${NOTHING_YET}`);
      }
    }
    return cache.get(s.slug);
  }

  // Animate one sheet turning over the binding (forward: right -> left, back: left -> right).
  // A 3D turn around the spine; the sheet's shadow grows as it lifts and settles as it lands.
  // Calls done() when the page has landed (straight away if there's no animation).
  let flipping = null;
  const PAGE_SHADOW = '0 2px 6px rgba(0,0,0,.15)';
  function turn(dir, frontHTML, backText, done) {
    if (flipping) flipping.finish();                       // a click mid-turn finishes the last one
    if (matchMedia('(prefers-reduced-motion: reduce), (max-width: 760px)').matches) return done();
    const R = page.getBoundingClientRect(), B = book.getBoundingClientRect();
    const L = leftSheet.getBoundingClientRect();
    const squash = (L.width || R.width * .35) / R.width; // the left page is narrower
    const f = document.createElement('div');
    f.className = 'flipper';
    Object.assign(f.style, { left: `${R.left - B.left}px`, top: `${R.top - B.top}px`,
                             width: `${R.width}px`, height: `${R.height}px`, transformOrigin: '-9px 50%' });
    f.innerHTML = `<div class="sheet paper front"></div><div class="sheet back"><div class="ghost"></div></div>`;
    f.querySelector('.front').innerHTML = frontHTML;
    f.querySelector('.back .ghost').textContent = backText;
    book.appendChild(f);

    const timing = { duration: 650, easing: 'cubic-bezier(.45,.05,.35,1)' };
    const flat = 'perspective(2200px) rotateY(0deg) scaleX(1)';
    const over = `perspective(2200px) rotateY(-180deg) scaleX(${squash.toFixed(3)})`;
    const anims = [f.animate({ transform: dir > 0 ? [flat, over] : [over, flat] }, timing)];
    // each face: shadow lifts with the sheet, and it dims a little while edge-on
    f.querySelectorAll('.sheet').forEach(face => anims.push(face.animate([
      { boxShadow: PAGE_SHADOW, filter: 'brightness(1)' },
      { boxShadow: '0 22px 44px rgba(0,0,0,.32)', filter: 'brightness(.9)', offset: .5 },
      { boxShadow: PAGE_SHADOW, filter: 'brightness(1)' },
    ], timing)));

    let landed = false;
    const end = () => { if (landed) return; landed = true; clearTimeout(safety); f.remove(); flipping = null; done(); };
    const safety = setTimeout(() => { anims.forEach(a => a.cancel()); end(); }, 1600);  // never leave a sheet stuck mid-turn
    flipping = { finish: () => { anims.forEach(a => a.cancel()); end(); } };
    anims[0].finished.then(end, () => {});
  }

  async function show() {
    const slug = location.hash.slice(1);
    // no #subject -> first page; a #subject that isn't in this notebook -> blank page (-1)
    const idx = slug ? subjects.findIndex(s => s.slug === slug) : 0;
    if (idx === current) return;
    const prev = current, oldHTML = page.innerHTML;
    const html = idx < 0 ? NOTHING_YET : await content(subjects[idx]);
    current = idx;
    const name = (i) => (i >= 0 ? subjects[i].name : '');
    if (prev === -2) { page.innerHTML = html; layout(idx); return; }      // first load: no animation
    // tabs that are changing sides ride along with the turning page, so hide them until it lands
    const lo = Math.min(prev, idx), hi = Math.max(prev, idx);
    book.querySelectorAll('.nb-left .tab, .nb-right .tab').forEach(t => {
      const i = +t.dataset.i;
      if (i >= lo && i < hi) t.classList.add('in-flight');
    });
    if (idx > prev) {
      // forward: the old page lifts off and lands on the left; the new page is already beneath it
      page.innerHTML = html;
      turn(1, oldHTML, name(prev), () => layout(idx));
    } else {
      // back: the page comes over from the left and lands on top of the right-hand stack
      leftSide(idx);
      turn(-1, html, name(idx), () => { page.innerHTML = html; layout(idx); });
    }
  }
  window.addEventListener('hashchange', show);
  show();
}
