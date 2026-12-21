const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const config = window.SAHAR || {};
const root = document.documentElement;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav = $('#nav'), menu = $('#menu'), form = $('#lead'), statusBox = $('#status'), header = $('header');

/* ---------------- Loader ---------------- */
let started = false;
function start(){
  if(started) return; started = true;
  root.classList.add('loaded');
  setTimeout(()=>{ const l=$('.loader'); if(l) l.remove(); }, 900);
  const h1 = $('.hero h1'); if(h1) h1.classList.add('split-in');
  $$('.hero [data-reveal]').forEach(el=>el.classList.add('in'));
}
if(reduce){ start(); }
else{
  addEventListener('load', ()=>setTimeout(start, 650));
  setTimeout(start, 2600); // never block the page for long
}

/* ---------------- Split headings into words ---------------- */
let wi = 0;
function splitNode(node, holder){
  [...node.childNodes].forEach(child=>{
    if(child.nodeType === 3){
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part=>{
        if(!part) return;
        if(/^\s+$/.test(part)){ frag.append(part); return; }
        const w = document.createElement('span'); w.className = 'w';
        const inner = document.createElement('span'); inner.textContent = part;
        inner.style.setProperty('--wd', (wi++ * 0.09 + (holder.closest('.hero') ? 0.25 : 0)) + 's');
        w.append(inner); frag.append(w);
      });
      child.replaceWith(frag);
    } else if(child.nodeType === 1 && child.tagName !== 'BR'){
      splitNode(child, holder);
    }
  });
}
$$('[data-split]').forEach(el=>{ wi = 0; el.setAttribute('aria-label', el.textContent.replace(/\s+/g,' ').trim()); splitNode(el, el); el.querySelectorAll('.w').forEach(w=>w.setAttribute('aria-hidden','true')); });

/* ---------------- Reveal on scroll ---------------- */
if(!reduce && 'IntersectionObserver' in window){
  const io = new IntersectionObserver(entries=>entries.forEach(e=>{
    if(!e.isIntersecting) return;
    const el = e.target;
    if(el.matches('[data-split]')) el.classList.add('split-in'); else el.classList.add('in');
    io.unobserve(el);
  }), {rootMargin:'0px 0px -8% 0px', threshold:.12});
  $$('[data-reveal],[data-split]').forEach(el=>{ if(!el.closest('.hero')) io.observe(el); });
} else {
  $$('[data-reveal]').forEach(el=>el.classList.add('in'));
  $$('[data-split]').forEach(el=>el.classList.add('split-in'));
  root.classList.add('no-anim');
}

/* ---------------- Golden dust in the hero ---------------- */
const dust = $('.dust');
if(dust && !reduce){
  const n = innerWidth < 740 ? 14 : 28;
  for(let i=0;i<n;i++){
    const d = document.createElement('i');
    d.style.left = (Math.random()*100) + '%';
    d.style.setProperty('--s', (1.5 + Math.random()*3).toFixed(1) + 'px');
    d.style.setProperty('--t', (9 + Math.random()*12).toFixed(1) + 's');
    d.style.setProperty('--dl', (-Math.random()*20).toFixed(1) + 's');
    d.style.setProperty('--x', ((Math.random()-.5)*160).toFixed(0) + 'px');
    dust.append(d);
  }
}

/* ---------------- Mouse-follow dawn glow ---------------- */
const hero = $('.hero'), dawn = $('.hero-dawn');
if(hero && dawn && !reduce && matchMedia('(pointer:fine)').matches){
  hero.addEventListener('pointermove', e=>{
    const r = hero.getBoundingClientRect();
    dawn.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    dawn.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });
}

/* ---------------- Scroll: header, progress, parallax, active link ---------------- */
const bar = $('.progress i');
const links = [...nav.querySelectorAll('a')];
const parallax = reduce ? [] : $$('[data-speed]');
let ticking = false, toTop;
function onScroll(){
  const y = scrollY, max = document.body.scrollHeight - innerHeight;
  header.classList.toggle('solid', y > 30);
  if(bar) bar.style.setProperty('--p', max > 0 ? (y / max).toFixed(4) : 0);
  if(toTop) toTop.classList.toggle('show', y > innerHeight * 0.9);
  const current = links.filter(a=>{ const t=$(a.hash); return t && t.getBoundingClientRect().top <= 140; }).pop() || links[0];
  links.forEach(a=>a.classList.toggle('active', a === current));
  if(innerWidth > 740){
    parallax.forEach(el=>{
      const r = el.getBoundingClientRect();
      if(r.bottom < -200 || r.top > innerHeight + 200) return;
      const off = (r.top + r.height/2 - innerHeight/2) * parseFloat(el.dataset.speed);
      el.style.translate = `0 ${off.toFixed(1)}px`;
    });
  } else parallax.forEach(el=>el.style.translate = '');
  ticking = false;
}
addEventListener('scroll', ()=>{ if(!ticking){ ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
addEventListener('resize', onScroll);

/* ---------------- Floating WhatsApp + back to top ---------------- */
if(config.whatsapp){
  const wa = document.createElement('a');
  wa.className = 'float wa'; wa.href = 'https://wa.me/' + config.whatsapp; wa.target = '_blank'; wa.rel = 'noopener';
  wa.setAttribute('aria-label', 'Chat with SAHAR on WhatsApp');
  wa.innerHTML = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6a10.6 10.6 0 0 1-5.4-1.5l-.4-.2-3.9 1 1-3.8-.2-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.2 1.3 3.4c.2.2 2.3 3.5 5.6 4.9 2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5l-.6-.3Z"/></svg>';
  document.body.append(wa);
}
toTop = document.createElement('a');
toTop.className = 'float totop'; toTop.href = '#home'; toTop.textContent = '↑';
toTop.setAttribute('aria-label', 'Back to top');
document.body.append(toTop);
onScroll();

/* ---------------- Smooth FAQ accordion ---------------- */
$$('.faqs details').forEach(d=>{
  const sum = d.querySelector('summary'), body = d.querySelector('.ans');
  sum.addEventListener('click', e=>{
    if(reduce || !body.animate) return;
    e.preventDefault();
    if(d.open){
      const a = body.animate([{height: body.offsetHeight + 'px', opacity:1},{height:'0px', opacity:0}], {duration:420, easing:'cubic-bezier(.2,.75,.2,1)'});
      d.classList.add('closing');
      a.onfinish = ()=>{ d.open = false; d.classList.remove('closing'); };
    } else {
      d.open = true;
      const h = body.offsetHeight;
      body.animate([{height:'0px', opacity:0},{height: h + 'px', opacity:1}], {duration:520, easing:'cubic-bezier(.2,.75,.2,1)'});
    }
  });
});

/* ---------------- Mobile menu ---------------- */
function toggle(open){
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => toggle(!nav.classList.contains('open'));
document.addEventListener('click', e=>{
  if(!menu.contains(e.target) && !nav.contains(e.target)) toggle(false);
  if(nav.contains(e.target) && e.target.closest('a')) toggle(false);
  const link = e.target.closest('[data-kind]');
  if(link && !sending){
    form.elements.kind.value = link.dataset.kind;
    update();
  }
});
document.addEventListener('keydown', e=>{
  if(e.key === 'Escape' && nav.classList.contains('open')){ toggle(false); menu.focus(); }
});

/* ---------------- Contact channels ---------------- */
function channel(text, url){
  const el = document.createElement(url ? 'a' : 'p');
  if(url) el.href = url;
  el.textContent = text;
  $('#channels').append(el);
}
if(config.area) channel(config.area);
const pretty = n => '+' + n.replace(/^91(\d{5})(\d{5})$/, '91 $1 $2');
if(config.whatsapp) channel(pretty(config.whatsapp), 'tel:+' + config.whatsapp);
if(config.phone2) channel(pretty(config.phone2), 'tel:+' + config.phone2);
if(config.whatsapp) channel('WhatsApp →', 'https://wa.me/' + config.whatsapp);
if(config.email) channel(config.email, 'mailto:' + config.email);

/* ---------------- Lead form (unchanged behaviour) ---------------- */
let sending = false;
const submit = form.querySelector('button'), fields = form.elements;
function update(){
  const quote = fields.kind.value === 'Quote';
  form.querySelectorAll('.quote').forEach(el=>{
    el.hidden = !quote; el.querySelector('input,select').disabled = !quote;
  });
  fields.message.required = !quote; fields.message.setCustomValidity('');
  $('#messageLabel').textContent = quote ? 'Additional details (optional)' : 'Your question';
  submit.textContent = (config.endpoint ? (quote ? 'Request a quote' : 'Send enquiry') : config.whatsapp ? 'Continue to WhatsApp' : config.email ? 'Open email draft' : 'Save request') + ' →';
  statusBox.textContent = config.endpoint ? '' : config.whatsapp || config.email ? 'Send the prepared message in your app to complete your request.' : 'Online submissions are currently unavailable. You can save a copy on your device.';
}
form.querySelectorAll('[name=kind]').forEach(el=>el.onchange = update);
fields.phone.oninput = () => fields.phone.setCustomValidity('');
fields.message.oninput = () => fields.message.setCustomValidity('');
update();
function fallback(data){
  const message = ['SAHAR — ' + data.kind, data.person, data.phone, data.email, data.city, data.venue, data.users && 'Potential daily users: ' + data.users, data.message].filter(Boolean).join('\n');
  const encoded = encodeURIComponent(message);
  if(config.whatsapp) location.href = 'https://wa.me/' + config.whatsapp + '?text=' + encoded;
  else if(config.email) location.href = 'mailto:' + config.email + '?subject=SAHAR%20' + data.kind + '&body=' + encoded;
  else {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([message], {type:'text/plain'}));
    a.download = 'SAHAR-request.txt'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href), 3000);
    statusBox.textContent = 'Copy prepared for download. Nothing was sent to SAHAR.';
  }
}
form.onsubmit = async e=>{
  e.preventDefault();
  if(sending) return;
  const data = Object.fromEntries(new FormData(form));
  if(!/^\d{8,15}$/.test(data.phone.replace(/[ +]/g, ''))){
    fields.phone.setCustomValidity('Enter 8 to 15 digits.'); form.reportValidity(); return;
  }
  if(data.kind === 'Enquiry' && !data.message.trim()){
    fields.message.setCustomValidity('Please enter a question.'); form.reportValidity(); return;
  }
  if(!config.endpoint) return fallback(data);
  sending = true;
  const controls = [...fields].filter(el=>!el.disabled);
  controls.forEach(el=>el.disabled = true);
  statusBox.textContent = 'Sending…';
  const controller = new AbortController(), timer = setTimeout(()=>controller.abort(), 25000);
  let sent = false;
  try{
    const response = await fetch(config.endpoint, {method:'POST', body:new URLSearchParams(data), signal:controller.signal});
    sent = response.ok && (await response.json()).ok === true;
  }catch(error){ sent = false; }
  finally{
    clearTimeout(timer); sending = false; controls.forEach(el=>el.disabled = false);
  }
  if(sent){
    form.reset(); update(); statusBox.textContent = 'Thank you. SAHAR received your request and will contact you.';
  }else{
    statusBox.textContent = 'We couldn’t confirm receipt. Please try again later.';
    if(config.whatsapp || config.email){
      const a = document.createElement('button'); a.type = 'button'; a.className = 'btn outline';
      a.textContent = config.whatsapp ? 'Try WhatsApp' : 'Try email'; a.onclick = () => fallback(data);
      statusBox.append(document.createElement('br'), a);
    }
  }
};
