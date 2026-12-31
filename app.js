const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)], calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Parts rise once as they come into view. If anything goes wrong they are shown anyway.
const show = e => e.classList.add('in'), parts = $$('[data-reveal]');
if ('IntersectionObserver' in window) { const io = new IntersectionObserver(all => all.forEach(o => { if (o.isIntersecting) { show(o.target); io.unobserve(o.target); } }), { rootMargin: '0px 0px -6% 0px' }); parts.forEach(e => io.observe(e)); } else parts.forEach(show);

// Pointing at a frame in the ring tells its name, date and status.
const say = $('.say'), usual = say.textContent;
for (const a of $$('.spot')) { const on = () => { say.textContent = a.dataset.say; }, off = () => { say.textContent = usual; }; a.addEventListener('pointerenter', on); a.addEventListener('focus', on); a.addEventListener('pointerleave', off); a.addEventListener('blur', off); }

// The filter.
const buttons = $$('[data-show]'), pick = s => { buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.show === s))); $$('[data-group]').forEach(g => { g.hidden = s !== 'all' && g.dataset.group !== s; }); if (s !== 'all') $$(`[data-group="${s}"] [data-reveal]`).forEach((e, i) => { if (i < 6) show(e); }); };
buttons.forEach(b => b.addEventListener('click', () => pick(b.dataset.show)));
// A link to a hidden game brings all of them back first.
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const t = document.getElementById(a.hash.slice(1)); if (t?.closest('[hidden]')) pick('all'); });

// Short silent clips play only while they are on screen, and one button stops them all.
let paused = calm; const clips = $$('video'), seen = new Set(), still = $('.still');
const run = v => { if (!paused && seen.has(v)) v.play().then(() => v.classList.add('on')).catch(() => {}); else v.pause(); };
const label = () => { still.textContent = paused ? 'Play clips' : 'Pause clips'; };
const vo = new IntersectionObserver(all => all.forEach(o => { o.isIntersecting ? seen.add(o.target) : seen.delete(o.target); run(o.target); }), { threshold: 0.35 }); clips.forEach(v => vo.observe(v));
still.addEventListener('click', () => { paused = !paused; label(); clips.forEach(run); }); label();

// A frame opens larger.
const look = $('.look'), box = $('.big', look), cap = $('.cap', look), frames = $$('a.frame'); let at = 0;
const open = i => { const list = frames.filter(f => !f.closest('[hidden]')); at = (i + list.length) % list.length; const f = list[at]; let e; if (f.dataset.clip && !calm) { e = document.createElement('video'); Object.assign(e, { src: f.dataset.clip, muted: true, loop: true, autoplay: true, playsInline: true, controls: true }); } else { e = new Image(); e.src = f.href; e.alt = $('img', f).alt; } box.replaceChildren(e); cap.textContent = f.dataset.name; if (!look.open) look.showModal(); };
for (const f of frames) f.addEventListener('click', e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(frames.filter(x => !x.closest('[hidden]')).indexOf(f)); });
look.addEventListener('click', e => { const go = e.target.dataset?.go; if (go === '0' || e.target === look) look.close(); else if (go) open(at + +go); });
look.addEventListener('keydown', e => { if (e.key === 'ArrowRight') open(at + 1); if (e.key === 'ArrowLeft') open(at - 1); });
look.addEventListener('close', () => box.replaceChildren());
