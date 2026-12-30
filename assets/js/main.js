(() => {
  'use strict';
  const C = window.CAMPAIGN || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const voteDate = '2027-02-04';

  /* ---------- হেডার ও মেনু ---------- */
  const header = $('#top'), menuBtn = $('#menuBtn'), menu = $('#menu');
  const paintHeader = () => header.classList.toggle('bg-field-deep', scrollY > 40 || !menu.hidden);
  const setMenu = open => {
    menu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.textContent = open ? 'বন্ধ' : 'মেনু';
    paintHeader();
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => e.target.closest('a') && setMenu(false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- ভোটের কাউন্টডাউন (বাংলাদেশ সময়) ---------- */
  const start = Date.parse(voteDate + 'T00:00:00+06:00');
  const count = $('#count');
  let timer;
  const tick = () => {
    const left = start - Date.now();
    if (left <= 0) {
      count.textContent = left > -864e5 ? 'আজ ভোটের দিন' : 'ভোট সম্পন্ন হয়েছে। সবাইকে ধন্যবাদ।';
      if (left <= -864e5) clearInterval(timer);
      return;
    }
    const s = Math.floor(left / 1000), p = n => bn(String(n).padStart(2, '0'));
    count.textContent = `বাকি ${bn(Math.floor(s / 86400))} দিন ${p(Math.floor(s / 3600) % 24)} ঘণ্টা ${p(Math.floor(s / 60) % 60)} মিনিট ${p(s % 60)} সেকেন্ড`;
  };
  timer = setInterval(tick, 1000);
  tick();

  /* ---------- কনফিগ থেকে প্রতীক ও যোগাযোগ ---------- */
  if (C.marka) { const m = $('#markaHero'); m.textContent = 'মার্কা: ' + C.marka; m.hidden = false; }
  const addLink = (href, text) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = text;
    a.className = 'underline decoration-henna decoration-2 underline-offset-8 hover:text-henna';
    if (/^https/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    $('#contact').append(a);
  };
  if (C.phone) addLink('tel:' + C.phone, 'ফোন: ' + bn(C.phone));
  if (C.whatsapp) addLink('https://wa.me/' + C.whatsapp, 'হোয়াটসঅ্যাপে লিখুন');
  if (/^https:\/\//.test(C.facebook || '')) {
    addLink(C.facebook, 'ফেসবুক পেজ');
    $$('[data-fb]').forEach(a => { a.href = C.facebook; a.hidden = false; });
  }

  /* ---------- ওয়ার্ড তালিকা ---------- */
  for (let i = 1; i <= 9; i++) {
    $('#cWard').add(new Option(bn(i) + ' নং', i));
    const l = document.createElement('label');
    l.className = 'cursor-pointer';
    l.innerHTML = `<input type="radio" name="ward" value="${i}" class="peer sr-only"><span class="flex h-14 items-center justify-center rounded-md border-2 border-field/25 bg-white pt-1 text-2xl font-bold transition hover:border-field peer-checked:border-field peer-checked:bg-field peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-henna"><span class="sr-only">ওয়ার্ড </span>${bn(i)}</span>`;
    $('#wardPick').append(l);
  }

  /* ---------- আবেদনের শব্দগুলো ভাগ করা ---------- */
  const lit = $('#lit');
  const split = n => {
    if (n.nodeType !== 3) return [...n.childNodes].forEach(split);
    const f = document.createDocumentFragment();
    n.textContent.split(/(\s+)/).forEach(t => {
      if (!t.trim()) return f.append(t);
      const w = document.createElement('span'); w.className = 'w'; w.textContent = t; f.append(w);
    });
    n.replaceWith(f);
  };
  split(lit);
  const words = $$('.w', lit);

  /* ---------- দেখা গেলে চালু ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .2 });
  $$('[data-in]').forEach(el => io.observe(el));

  /* ---------- পোস্টারের দড়ি ---------- */
  const sec = $('#protishruti'), line = $('#line'), rail = $('.rail', sec);
  const posters = $$('.poster', line).map((el, i) => ({ el, a: 0, v: 0, k: .045 + (i % 3) * .012 }));
  const wide = matchMedia('(min-width: 1024px) and (min-height: 640px)');
  let pinned = false, dist = 0;
  const layout = () => {
    pinned = wide.matches && !calm.matches;
    sec.classList.toggle('pinned', pinned);
    line.style.transform = '';
    line.style.paddingInline = pinned ? '3vw' : '';
    dist = pinned ? Math.max(0, line.scrollWidth - innerWidth) : 0;
    sec.style.height = pinned ? innerHeight + dist + 'px' : '';
    rail.tabIndex = pinned ? -1 : 0;
  };
  layout();
  addEventListener('resize', layout);
  document.fonts && document.fonts.ready.then(layout);

  /* ---------- একটাই অ্যানিমেশন লুপ, দরকার না হলে থেমে থাকে ---------- */
  const figure = $('#figure'), lead = $('.lead'), leadImg = $('.lead-img');
  let x = null, lastX = 0, running = false;
  const frame = () => {
    const vh = innerHeight, r = lit.getBoundingClientRect();
    if (r.top < vh && r.bottom > 0) {
      const p = clamp((vh * .82 - r.top) / (r.height + vh * .25), 0, 1);
      words.forEach((w, i) => w.classList.toggle('on', i < p * words.length + .01 && p > 0));
    } else words.forEach(w => w.classList.toggle('on', r.bottom <= 0));

    if (calm.matches) { running = false; return; }
    if (scrollY < vh) figure.style.transform = `translateY(${scrollY * .1}px)`;

    const lr = lead.getBoundingClientRect();
    if (lr.top < vh && lr.bottom > 0) leadImg.style.transform = `translateY(${(-clamp((vh - lr.top) / (vh + lr.height), 0, 1) * 13.5).toFixed(2)}%)`;

    let target = pinned ? clamp(-sec.getBoundingClientRect().top, 0, dist) : rail.scrollLeft;
    if (x === null) x = lastX = target;
    x += (target - x) * (pinned ? .12 : 1);
    const vel = clamp(x - lastX, -40, 40);
    lastX = x;
    if (pinned) line.style.transform = `translate3d(${-x}px,0,0)`;
    let busy = Math.abs(target - x) > .2;
    posters.forEach(o => {
      o.v += (vel * .16 - o.a) * o.k;   // স্প্রিং: গতি অনুযায়ী দোলে, তারপর স্থির হয়
      o.v *= .93;
      o.a += o.v;
      if (Math.abs(o.a) > .02 || Math.abs(o.v) > .01) busy = true;
      o.el.style.setProperty('--r', o.a.toFixed(2) + 'deg');
    });
    if (busy) requestAnimationFrame(frame); else running = false;
  };
  const wake = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', () => { paintHeader(); wake(); }, { passive: true });
  rail.addEventListener('scroll', wake, { passive: true });
  addEventListener('resize', wake);
  line.addEventListener('pointerover', e => {
    if (calm.matches || e.pointerType !== 'mouse') return;
    const el = e.target.closest('.poster');
    if (!el || el.contains(e.relatedTarget)) return;
    const b = el.getBoundingClientRect();
    posters.find(o => o.el === el).v += e.clientX < b.left + b.width / 2 ? -.35 : .35;
    wake();
  });
  paintHeader(); wake();

  /* ---------- ফাইল নামানো ---------- */
  const save = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  const copy = async text => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const t = document.createElement('textarea');
      t.value = text; t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t); t.select();
      const ok = document.execCommand('copy'); t.remove(); return ok;
    }
  };

  $('#ics').addEventListener('click', () => {
    const d = voteDate.replace(/-/g, ''), n = new Date(Date.parse(voteDate) + 864e5).toISOString().slice(0, 10).replace(/-/g, '');
    save(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bulu//BN', 'BEGIN:VEVENT', `UID:vote-${d}@mokamtala`, `DTSTAMP:${d}T000000Z`,
      `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`, 'SUMMARY:ভোটের দিন: মোকামতলা সদর ইউনিয়ন', 'BEGIN:VALARM', 'TRIGGER:-PT12H', 'ACTION:DISPLAY',
      'DESCRIPTION:আগামীকাল ভোট', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')], { type: 'text/calendar;charset=utf-8' }), 'voter-din.ics');
  });

  /* ---------- সমর্থন কার্ড ---------- */
  const cv = $('#cv'), g = cv.getContext('2d'), cName = $('#cName'), cWard = $('#cWard'), cMsg = $('#cMsg');
  const F = '"Anek Bangla","Noto Sans Bengali",sans-serif';
  let face = null;
  const fit = (t, size, max, weight = 800) => {
    do { g.font = `${weight} ${size}px ${F}`; size -= 2; } while (g.measureText(t).width > max && size > 24);
  };
  /* সমর্থকের ছবি: ব্রাউজারের ভেতরেই থাকে, কোথাও পাঠানো হয় না */
  const cTools = $('#cTools'), cZoom = $('#cZoom'), cPhoto = $('#cPhoto'), cPhotoL = $('#cPhotoL');
  const me = { x: 800, y: 655, r: 205 };
  let pic = null, px = 0, py = 0;
  const drawMe = () => {
    const s = 2 * me.r / Math.min(pic.width, pic.height) * cZoom.value, w = pic.width * s, h = pic.height * s;
    px = clamp(px, me.r - w / 2, w / 2 - me.r); py = clamp(py, me.r - h / 2, h / 2 - me.r);
    g.fillStyle = '#fff'; g.beginPath(); g.arc(me.x, me.y, me.r + 13, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(me.x, me.y, me.r, 0, 7); g.clip();
    g.drawImage(pic, me.x + px - w / 2, me.y + py - h / 2, w, h);
    g.restore();
  };
  const draw = () => {
    const W = 1080, H = 1350, mid = 540, cx = pic ? 375 : 540, cy = 555, R = pic ? 315 : 345;
    g.fillStyle = '#0A3B2A'; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.05)';
    for (let i = 0; i < 24; i++) {
      const a = i * Math.PI / 12;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, 1200, a, a + Math.PI / 24); g.fill();
    }
    g.fillStyle = '#F7A51C'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    if (face) {
      const top = cy + R - 2 * R * 1.22;
      g.save(); g.beginPath();
      g.moveTo(cx - R, top); g.lineTo(cx + R, top); g.lineTo(cx + R, cy); g.arc(cx, cy, R, 0, Math.PI); g.closePath(); g.clip();
      g.drawImage(face, cx - R, top, 2 * R, 2 * R * 1.4);
      g.restore();
    }
    if (pic) drawMe();
    g.fillStyle = '#C9331A'; g.fillRect(0, 930, W, 420);
    g.textAlign = 'center'; g.fillStyle = '#fff';
    const name = cName.value.trim() || 'আপনার নাম';
    fit('আমি আছি বুলুর সঙ্গে', 104, 960); g.fillText('আমি আছি বুলুর সঙ্গে', mid, 1056);
    const who = name + (cWard.value ? `, ${bn(cWard.value)} নং ওয়ার্ড` : '');
    g.fillStyle = '#FFD27A'; fit(who, 62, 960, 700); g.fillText(who, mid, 1154);
    g.fillStyle = '#fff';
    const l1 = 'বুলবুল আহম্মেদ বুলু, চেয়ারম্যান পদপ্রার্থী, মোকামতলা সদর ইউনিয়ন';
    fit(l1, 36, 960, 600); g.fillText(l1, mid, 1240);
    const l2 = (C.marka ? `মার্কা: ${C.marka}   ` : '') + 'ভোট ৪ ফেব্রুয়ারি';
    fit(l2, 42, 960, 700); g.fillText(l2, mid, 1300);
    cv.setAttribute('aria-label', `সমর্থন কার্ড: আমি আছি বুলুর সঙ্গে। ${who}`);
  };
  let loading;
  const loadCard = () => loading ||= (async () => {
    draw();
    await Promise.all([
      new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'assets/js/portrait-data.js'; s.onload = ok; s.onerror = no; document.body.append(s); })
        .then(async () => { const i = new Image(); i.src = window.BULU_PORTRAIT; await i.decode(); face = i; }),
      ...[600, 700, 800].map(w => document.fonts.load(`${w} 40px "Anek Bangla"`, 'বুলু').catch(() => {}))
    ]);
    draw();
  })();
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); loadCard().catch(() => { cMsg.textContent = 'ছবি লোড হয়নি। পেজটি আবার খুলুন।'; }); } }, { rootMargin: '900px' }).observe(cv);
  cName.addEventListener('input', draw);
  cWard.addEventListener('change', draw);
  const setPic = p => {
    pic = p; px = py = 0; cZoom.value = 1;
    cTools.hidden = !p; cv.classList.toggle('has-photo', !!p);
    if (p) { cv.tabIndex = 0; cv.style.setProperty('--ry', '0deg'); cv.style.setProperty('--rx', '0deg'); } else cv.removeAttribute('tabindex');
    cPhotoL.textContent = p ? 'অন্য ছবি দিন' : 'নিজের ছবি দিন';
    draw();
  };
  cPhoto.addEventListener('change', async () => {
    const f = cPhoto.files[0]; cPhoto.value = '';
    if (!f) return;
    const url = URL.createObjectURL(f), im = new Image();
    try {
      im.src = url; await im.decode();
      const k = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      setPic(c); cMsg.textContent = 'ছবি বসেছে।';
    } catch { cMsg.textContent = 'এই ছবিটি খোলা যাচ্ছে না। অন্য একটি JPG বা PNG ছবি দিন।'; }
    finally { URL.revokeObjectURL(url); }
  });
  cZoom.addEventListener('input', draw);
  $('#cClear').addEventListener('click', () => { setPic(null); cMsg.textContent = 'ছবি বাদ দেওয়া হয়েছে।'; cPhoto.focus({ preventScroll: true }); });
  const at2 = (x, y) => { const b = cv.getBoundingClientRect(); return [(x - b.left) * 1080 / b.width, (y - b.top) * 1350 / b.height]; };
  const onMe = (x, y) => { const [a, b] = at2(x, y); return pic && Math.hypot(a - me.x, b - me.y) < me.r; };
  let drag = null;
  cv.addEventListener('touchstart', e => { if (e.touches.length === 1 && onMe(e.touches[0].clientX, e.touches[0].clientY)) e.preventDefault(); }, { passive: false });
  cv.addEventListener('pointerdown', e => { if (onMe(e.clientX, e.clientY)) { drag = at2(e.clientX, e.clientY); cv.setPointerCapture(e.pointerId); } });
  cv.addEventListener('pointermove', e => {
    if (!drag || !pic) return;
    const p = at2(e.clientX, e.clientY); px += p[0] - drag[0]; py += p[1] - drag[1]; drag = p; draw();
  });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
  cv.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key];
    if (!d || !pic) return;
    e.preventDefault(); px += d[0]; py += d[1]; draw();
  });
  const cardBlob = async () => {
    if (!cName.value.trim()) { cMsg.textContent = 'আগে আপনার নাম লিখুন।'; cName.focus(); return null; }
    await loadCard(); draw();
    return new Promise(ok => cv.toBlob(ok, 'image/png'));
  };
  $('#cSave').addEventListener('click', async () => {
    const b = await cardBlob(); if (!b) return;
    save(b, 'bulu-somorthon-card.png'); cMsg.textContent = 'কার্ড নামানো হয়েছে।';
  });
  const probe = window.File && new File([''], 'a.png', { type: 'image/png' });
  if (navigator.canShare && probe && navigator.canShare({ files: [probe] })) {
    $('#cShare').hidden = false;
    $('#cShare').addEventListener('click', async () => {
      const b = await cardBlob(); if (!b) return;
      try { await navigator.share({ files: [new File([b], 'bulu-somorthon-card.png', { type: 'image/png' })] }); }
      catch (e) { if (e.name !== 'AbortError') cMsg.textContent = 'শেয়ার হয়নি। কার্ড নামিয়ে পাঠান।'; }
    });
  }
  if (matchMedia('(hover: hover)').matches && !calm.matches) {
    const box = $('#tiltBox');
    box.addEventListener('pointermove', e => {
      if (pic) return;
      const b = box.getBoundingClientRect();
      cv.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 14 + 'deg');
      cv.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 10 + 'deg');
    });
    box.addEventListener('pointerleave', () => { cv.style.setProperty('--ry', '0deg'); cv.style.setProperty('--rx', '0deg'); });
  }

  /* ---------- মতামত ---------- */
  const form = $('#form'), fMsg = $('#fMsg');
  if (C.whatsapp) $('#fBtn').textContent = 'হোয়াটসঅ্যাপে পাঠান';
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const d = new FormData(form), msg = (d.get('msg') || '').trim();
    if (!d.get('ward')) { fMsg.textContent = 'আপনার ওয়ার্ড বাছুন।'; $('input[name=ward]').focus(); return; }
    if (!msg) { fMsg.textContent = 'আপনার কথাটি লিখুন।'; form.msg.focus(); return; }
    const who = d.get('name').trim();
    const text = `ওয়ার্ড: ${bn(d.get('ward'))}\nবিষয়: ${d.get('topic')}\n${who ? `নাম: ${who}\n` : ''}\n${msg}`;
    if (C.whatsapp) { window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener'); fMsg.textContent = 'হোয়াটসঅ্যাপ খুলেছে। সেখানে পাঠান চাপুন।'; return; }
    fMsg.textContent = await copy(text) ? 'কপি হয়েছে। এবার হোয়াটসঅ্যাপ বা মেসেঞ্জারে পেস্ট করে আমাদের পাঠান।' : 'কপি হয়নি। লেখাটি হাতে বেছে কপি করুন।';
  });

  /* ---------- ছবি বড় করে দেখা ---------- */
  const box = $('#box'), boxImg = $('#boxImg'), shots = $$('a.shot');
  const allShots = $('#shots'), more = $('#moreShots');
  more.hidden = false;
  more.addEventListener('click', () => { allShots.classList.add('all'); more.hidden = true; });
  let at = 0;
  const show = i => {
    at = (i + shots.length) % shots.length;
    const a = shots[at], im = $('img', a);
    boxImg.src = a.href;
    boxImg.alt = im.alt;
    boxImg.classList.toggle('tall', im.height > im.width);
    $('#boxCap').textContent = a.dataset.cap;
    box.scrollTop = 0;
  };
  if (box.showModal) shots.forEach((a, i) => a.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); show(i); box.showModal();
  }));
  $('#boxPrev').addEventListener('click', () => show(at - 1));
  $('#boxNext').addEventListener('click', () => show(at + 1));
  $('#boxClose').addEventListener('click', () => box.close());
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') show(at - 1);
    if (e.key === 'ArrowRight') show(at + 1);
  });

  /* ---------- এলাকার মানুষের কথা ---------- */
  const starts = $$('.ask').map(a => a.dataset.start);
  $$('.ask').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    form.topic.value = a.dataset.topic;
    if (!form.msg.value.trim() || starts.includes(form.msg.value)) form.msg.value = a.dataset.start;
    $('#motamot').scrollIntoView();
    form.msg.focus({ preventScroll: true });
    form.msg.setSelectionRange(form.msg.value.length, form.msg.value.length);
  }));
  const voices = (C.voices || []).filter(v => v && v.text && v.name);
  voices.forEach(v => {
    const f = document.createElement('figure'), q = document.createElement('blockquote'), c = document.createElement('figcaption');
    q.className = 'font-text text-2xl leading-relaxed'; q.textContent = `“${v.text}”`;
    c.className = 'mt-4 text-lg font-bold'; c.textContent = v.who ? `${v.name}, ${v.who}` : v.name;
    f.append(q, c); $('#voices').append(f);
  });
  $('#voices').hidden = !voices.length;

  /* ---------- সাইট শেয়ার ---------- */
  $('#siteShare').addEventListener('click', async () => {
    const url = location.href.split('#')[0];
    if (navigator.share) { try { await navigator.share({ title: document.title, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    $('#sMsg').textContent = await copy(url) ? 'লিংক কপি হয়েছে।' : url;
  });
})();
