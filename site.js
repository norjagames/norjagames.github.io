/* Shared Norja Games site behaviour: letters, shapes, marquees, countdown, reveal, confetti, cursor. */
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const COLORS = ['#f2b33d','#ff5a4e','#4fb3ff','#47d7a0','#ff6fb5'];
const POSERS_LAUNCH = new Date('2026-12-17T00:00:00-08:00').getTime(); // Thu 17 Dec, midnight Pacific

/* bouncy letters: <span class="bouncy" data-t="WORD"></span> */
let li = 0;
document.querySelectorAll('[data-t]').forEach(w => {
  w.classList.add('bouncy');
  [...w.dataset.t].forEach(ch => {
    const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch;
    s.style.setProperty('--i', li++); s.style.setProperty('--c', COLORS[li % 5]); w.appendChild(s);
    s.addEventListener('click', e => { burst(e.clientX, e.clientY, 18);
      s.animate([{transform:'scale(1)'},{transform:'scale(1.4) rotate(15deg)'},{transform:'scale(1)'}],{duration:500,easing:'cubic-bezier(.3,1.8,.5,1)'}); });
  });
});

/* floating shapes in any .shapes box, with mouse parallax */
const SH = ['<polygon points="50,6 94,94 6,94" fill="F"/>','<rect x="10" y="10" width="80" height="80" rx="18" fill="F"/>',
  '<circle cx="50" cy="50" r="42" fill="none" stroke="F" stroke-width="14"/>','<path d="M50 4l12 32 34 2-27 21 10 33-29-19-29 19 10-33L4 38l34-2z" fill="F"/>',
  '<path d="M10 50h80M50 10v80" stroke="F" stroke-width="18" stroke-linecap="round"/>'];
const shapes = [];
document.querySelectorAll('.shapes').forEach(box => {
  const n = +(box.dataset.n || 12);
  for (let k = 0; k < n; k++) { const d = document.createElement('div'); d.className = 'shape'; const sz = 26 + Math.random() * 64;
    d.style.cssText = `width:${sz}px;height:${sz}px;left:${Math.random()*96}%;top:${Math.random()*92}%;opacity:${.2+Math.random()*.4}`;
    d.innerHTML = `<svg viewBox="0 0 100 100" style="--s:${14+Math.random()*30}s;${Math.random()<.5?'animation-direction:reverse':''}">${SH[k%5].replace('F',COLORS[k%5])}</svg>`;
    d.dataset.z = (Math.random()*2+.4).toFixed(2); box.appendChild(d); shapes.push(d); }
});
addEventListener('pointermove', e => { if (reduce) return;
  const x = e.clientX/innerWidth - .5, y = e.clientY/innerHeight - .5;
  shapes.forEach(s => s.style.transform = `translate(${x*-40*s.dataset.z}px,${y*-40*s.dataset.z}px)`); });

/* marquees: <div class="track" data-words="A|B|C"> */
document.querySelectorAll('.track[data-words]').forEach(t => {
  const h = t.dataset.words.split('|').map(w => `<span>${w}</span><span>✦</span>`).join(''); t.innerHTML = h + h + h + h; });

/* countdowns: <div class="countdown" data-to="posers"> */
document.querySelectorAll('.countdown').forEach(cd => {
  cd.innerHTML = ['Days','Hours','Mins','Secs'].map(u => `<div class="cd"><b>00</b><small>${u}</small></div>`).join('');
  const cells = cd.querySelectorAll('b');
  const tick = () => { const s = Math.max(0, Math.floor((POSERS_LAUNCH - Date.now())/1000));
    [Math.floor(s/86400), Math.floor(s/3600)%24, Math.floor(s/60)%60, s%60].forEach((n,j) => cells[j].textContent = String(n).padStart(2,'0'));
    if (s === 0 && cd.dataset.live) { cd.outerHTML = `<div class="pill" style="font-size:20px">🎄 <b>Out now</b> in Fortnite</div>`; } };
  tick(); setInterval(tick, 1000);
});

/* scroll reveal */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.12});
function reveal(root=document){ root.querySelectorAll('.rv:not(.in)').forEach((el,k) => { el.style.transitionDelay = (k%3)*90+'ms'; io.observe(el); }); }
reveal();

/* confetti */
function burst(x, y, n=40){ if (reduce) return; for (let k=0;k<n;k++){ const c=document.createElement('div'); c.className='conf'; c.style.background=COLORS[k%5]; document.body.appendChild(c);
  const ang=Math.random()*Math.PI*2, v=6+Math.random()*10; let vx=Math.cos(ang)*v, vy=Math.sin(ang)*v-8, px=x, py=y, rot=Math.random()*360, life=0;
  (function f(){ vy+=.45; vx*=.98; px+=vx; py+=vy; rot+=vx*3; life++; c.style.transform=`translate(${px}px,${py}px) rotate(${rot}deg)`; c.style.opacity=1-life/90;
    if (life<90) requestAnimationFrame(f); else c.remove(); })(); } }
document.addEventListener('click', e => { const b = e.target.closest('.btn,.logo'); if (b) burst(e.clientX, e.clientY, b.classList.contains('logo') ? 60 : 24); });

/* toast */
function toast(msg){ let t = $('.toast'); if (!t){ t=document.createElement('div'); t.className='toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2200); }

/* 3D tilt on .tilt */
function tilt(el){ if (reduce) return;
  el.addEventListener('pointermove', e => { const r=el.getBoundingClientRect(); const x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    el.style.transform = `rotateY(${x*12}deg) rotateX(${-y*12}deg)`; });
  el.addEventListener('pointerleave', () => el.style.transform = ''); }
document.querySelectorAll('.tilt').forEach(tilt);

/* cursor dot */
const dot = document.createElement('div'); dot.className = 'dot'; document.body.appendChild(dot);
let dx=0, dy=0, tx=-99, ty=-99;
addEventListener('pointermove', e => { tx=e.clientX; ty=e.clientY;
  dot.classList.toggle('big', !!e.target.closest('a,.btn,.player,.toy,.flip'));
  dot.style.opacity = e.target.closest('.stage') ? 0 : 1; });
(function m(){ dx+=(tx-dx)*.22; dy+=(ty-dy)*.22; dot.style.transform=`translate(${dx}px,${dy}px)`; requestAnimationFrame(m); })();
