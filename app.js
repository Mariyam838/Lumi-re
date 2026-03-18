/* ═══════════════════════════════════════════════
   LUMIÈRE — Main Application Script
   ═══════════════════════════════════════════════ */

/* ── CUSTOM CURSOR ── */
(function initCursor() {
  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  let mx = -100, my = -100, rx = -100, ry = -100;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  function animateCursor() {
    dot.style.left = mx + 'px';
    dot.style.top  = my + 'px';
    rx += (mx - rx) * 0.14;
    ry += (my - ry) * 0.14;
    ring.style.left = rx + 'px';
    ring.style.top  = ry + 'px';
    requestAnimationFrame(animateCursor);
  }
  animateCursor();

  document.querySelectorAll('a, button, [onclick], .cat-tile, .svc-card, .spec-card, .spec-full-card, .testi-card, .svc-sel-card, .spec-sel-card, .cal-day, .time-btn, .addon-card, .filter-pill, .bstep, .mem-card, .bk-item').forEach(el => {
    el.addEventListener('mouseenter', () => { dot.classList.add('hovered'); ring.classList.add('hovered'); });
    el.addEventListener('mouseleave', () => { dot.classList.remove('hovered'); ring.classList.remove('hovered'); });
  });
})();

/* ── SPLASH ── */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('splash').classList.add('exit');
  }, 2900);
});

/* ── NAV SCROLL ── */
window.addEventListener('scroll', () => {
  document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 50);
});

/* ── MOBILE MENU ── */
function toggleMobileMenu() {
  document.getElementById('mobileOverlay').classList.toggle('open');
}

/* ── PAGE ROUTER ── */
function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  const page = document.getElementById('page-' + id);
  if (page) { page.classList.add('active'); }
  window.scrollTo({ top: 0 });

  // Update active nav
  document.querySelectorAll('.nav-center a').forEach(a => a.classList.remove('active'));
  const navLink = document.getElementById('nl-' + id);
  if (navLink) navLink.classList.add('active');

  // Page-specific init
  if (id === 'services')     renderServicePage('All');
  if (id === 'specialists')  renderSpecialistsPage();
  if (id === 'booking')      initBooking();
  if (id === 'payment')      syncPaymentPage();
  if (id === 'confirmation') syncConfirmation();

  // Kick scroll reveals
  setTimeout(triggerReveals, 100);

  document.getElementById('mobileOverlay').classList.remove('open');
}

/* ── SCROLL REVEAL ── */
function triggerReveals() {
  const els = document.querySelectorAll('.page.active .reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
  }, { threshold: 0.1 });
  els.forEach(el => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
  triggerReveals();
  buildHomePage();
  setTimeout(triggerReveals, 500);
});

/* ═══════════════════════════
   DATA
═══════════════════════════ */
const SERVICES = [
  { cat:'Hair',   name:'Balayage & Color',     desc:'Hand-painted highlights for natural, sun-kissed dimension. Customized to your unique tone and lifestyle.',  price:450,  dur:'2.5 hrs', badge:'Popular',   img:'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&q=80' },
  { cat:'Hair',   name:'Keratin Treatment',     desc:'Smoothing and restoring treatment that tames frizz and adds mirror-like shine for up to 6 months.',         price:550,  dur:'3 hrs',   img:'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=600&q=80' },
  { cat:'Hair',   name:'Signature Blowout',     desc:'A transformative blowdry experience for effortless, glossy results that last for days.',                    price:180,  dur:'45 min',  img:'https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=600&q=80' },
  { cat:'Hair',   name:'Hair Spa Treatment',    desc:'Deep nourishment ritual combining heat therapy and botanical extracts to restore vitality.',                 price:320,  dur:'90 min',  img:'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=600&q=80' },
  { cat:'Skin',   name:'Gold Radiance Facial',  desc:'24K gold infusion treatment to restore luminosity and deeply nourish mature and dull skin.',                price:680,  dur:'75 min',  badge:'Signature', img:'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=600&q=80' },
  { cat:'Skin',   name:'Hydra Glow Facial',     desc:'Intense hydration therapy using marine actives for dewy, plumped, visibly radiant skin.',                   price:480,  dur:'60 min',  img:'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?w=600&q=80' },
  { cat:'Skin',   name:'Chemical Peel',         desc:'Advanced exfoliation to resurface, brighten, and renew skin for a fresh, luminous complexion.',             price:350,  dur:'45 min',  img:'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?w=600&q=80' },
  { cat:'Massage',name:'Arabian Oud Ritual',    desc:'A full-body journey with warm oud-infused oils, blending ancient traditions with modern luxury.',           price:520,  dur:'90 min',  badge:'Signature', img:'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=600&q=80' },
  { cat:'Massage',name:'Hot Stone Massage',     desc:'Volcanic basalt stones melt deep-seated tension while restoring energetic balance.',                        price:380,  dur:'60 min',  img:'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?w=600&q=80' },
  { cat:'Massage',name:'Swedish Relaxation',    desc:'The classic therapeutic massage redefined with aromatherapy oils and medium-deep pressure.',                 price:280,  dur:'60 min',  img:'https://images.unsplash.com/photo-1519823551278-64ac92734fb1?w=600&q=80' },
  { cat:'Nails',  name:'Crystal Nail Art',      desc:'Bespoke nail designs adorned with Swarovski crystals and precision gel application.',                       price:220,  dur:'60 min',  badge:'Popular',   img:'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80' },
  { cat:'Nails',  name:'French Manicure',       desc:'The timeless classic perfected with French precision, flawless shaping and a luminous top coat.',           price:120,  dur:'45 min',  img:'https://images.unsplash.com/photo-1604654894610-df63bc536371?w=600&q=80' },
];

const SPECIALISTS = [
  { name:'Sofia Laurent', role:'Senior Colorist',    exp:'12 yrs', rating:'4.9', tags:['Color','Balayage','Highlights'], img:'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&q=80' },
  { name:'Aisha Malik',   role:'Skin Specialist',    exp:'8 yrs',  rating:'5.0', tags:['Facials','Peels','Analysis'],    img:'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&q=80' },
  { name:'Elena Petrov',  role:'Massage Therapist',  exp:'10 yrs', rating:'4.8', tags:['Swedish','Hot Stone','Oud'],     img:'https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?w=400&q=80' },
  { name:'Priya Nair',    role:'Nail Artist',        exp:'6 yrs',  rating:'4.9', tags:['Nail Art','Gel','Crystal'],      img:'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=400&q=80' },
  { name:'Leila Hassan',  role:'Hair Stylist',       exp:'9 yrs',  rating:'4.8', tags:['Cuts','Blowout','Styling'],      img:'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=400&q=80' },
  { name:'Yasmin Al Ali', role:'Esthetician',        exp:'7 yrs',  rating:'4.9', tags:['Waxing','Brows','Lashes'],       img:'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?w=400&q=80' },
  { name:'Nour Karimi',   role:'Spa Therapist',      exp:'11 yrs', rating:'5.0', tags:['Ritual','Hammam','Wrap'],        img:'https://images.unsplash.com/photo-1502685104226-ee32379fefbe?w=400&q=80' },
  { name:'Diana Morel',   role:'Hair Colourist',     exp:'14 yrs', rating:'4.9', tags:['Platinum','Toning','Keratin'],   img:'https://images.unsplash.com/photo-1485893086445-ed75865251e0?w=400&q=80' },
];

const ADDONS = [
  { name:'Head Massage',        price:80,  dur:'15 min' },
  { name:'Premium Argan Oils',  price:60,  dur:'Upgrade' },
  { name:'Deep Conditioning',   price:120, dur:'20 min' },
  { name:'Scalp Treatment',     price:90,  dur:'15 min' },
  { name:'Eye Treatment',       price:75,  dur:'15 min' },
  { name:'Hand Massage',        price:65,  dur:'10 min' },
];

/* ═══════════════════════════
   HOME PAGE
═══════════════════════════ */
function buildHomePage() {
  renderFeaturedServices();
  renderHomeSpecialists();
}

function renderFeaturedServices() {
  const grid = document.getElementById('home-services-grid');
  if (!grid) return;
  const featured = SERVICES.filter(s => s.badge).slice(0, 3);
  grid.innerHTML = featured.map(s => svcCardHTML(s)).join('');
}

function renderHomeSpecialists() {
  const grid = document.getElementById('home-spec-grid');
  if (!grid) return;
  grid.innerHTML = SPECIALISTS.slice(0, 4).map(s => `
    <div class="spec-card reveal" onclick="showPage('specialists')">
      <div class="spec-img-wrap">
        <img src="${s.img}" alt="${s.name}" loading="lazy">
        <div class="spec-img-overlay">
          <button class="spec-hover-btn">View Profile</button>
        </div>
      </div>
      <p class="spec-name">${s.name}</p>
      <p class="spec-role">${s.role}</p>
      <div class="spec-stars">★★★★★ <span class="spec-rating-num">${s.rating}</span></div>
    </div>
  `).join('');
}

/* ═══════════════════════════
   SERVICES PAGE
═══════════════════════════ */
function renderServicePage(cat) {
  const grid = document.getElementById('svc-page-grid');
  if (!grid) return;
  const list = cat === 'All' ? SERVICES : SERVICES.filter(s => s.cat === cat);
  grid.innerHTML = list.map(s => svcCardHTML(s)).join('');
  triggerReveals();
}

function filterServices(cat, btn) {
  document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderServicePage(cat);
}

function filterAndGo(cat) {
  showPage('services');
  renderServicePage(cat);
  document.querySelectorAll('.filter-pill').forEach(b => b.classList.toggle('active', b.textContent.trim() === cat));
}

function svcCardHTML(s) {
  return `
    <a class="svc-card reveal" onclick="showPage('booking')">
      <div class="svc-card-img">
        <img src="${s.img}" alt="${s.name}" loading="lazy">
        ${s.badge ? `<span class="svc-tag">${s.badge}</span>` : ''}
      </div>
      <div class="svc-card-body">
        <p class="svc-cat">${s.cat}</p>
        <h3 class="svc-name">${s.name}</h3>
        <p class="svc-desc">${s.desc}</p>
        <div class="svc-footer">
          <span class="svc-price">AED ${s.price}</span>
          <span class="svc-dur">${s.dur}</span>
        </div>
      </div>
    </a>`;
}

/* ═══════════════════════════
   SPECIALISTS PAGE
═══════════════════════════ */
function renderSpecialistsPage() {
  const grid = document.getElementById('spec-page-grid');
  if (!grid) return;
  grid.innerHTML = SPECIALISTS.map(s => `
    <div class="spec-full-card reveal" onclick="showPage('booking')">
      <div class="spec-full-photo">
        <img src="${s.img}" alt="${s.name}" loading="lazy">
      </div>
      <div class="spec-full-body">
        <p class="spec-full-name">${s.name}</p>
        <p class="spec-full-role">${s.role}</p>
        <div class="spec-tags">${s.tags.map(t => `<span class="spec-tag">${t}</span>`).join('')}</div>
        <div class="spec-full-foot">
          <span class="spec-exp">${s.exp} experience</span>
          <span style="color:var(--gold);font-size:12px">★★★★★ ${s.rating}</span>
        </div>
      </div>
    </div>
  `).join('');
}

/* ═══════════════════════════
   BOOKING
═══════════════════════════ */
const booking = {
  step: 1,
  service: '', cat: '', price: 0, dur: '',
  specialist: '',
  date: '', time: '',
  addons: [], addonsTotal: 0
};
let calYear = 2025, calMon = 2; // March

function initBooking() {
  booking.step = 1;
  renderBookingStep(1);
}

function renderBookingStep(n) {
  booking.step = n;
  document.querySelectorAll('.bpanel').forEach(p => p.classList.remove('active'));
  document.getElementById('bp' + n).classList.add('active');
  document.querySelectorAll('.bstep').forEach((s, i) => {
    s.classList.remove('active', 'done');
    if (i + 1 === n) s.classList.add('active');
    else if (i + 1 < n) s.classList.add('done');
  });
  if (n === 2) renderSpecialistSelector();
  if (n === 3) buildCalendar();
  if (n === 4) buildTimeSlots();
  if (n === 5) renderAddons();
  if (n === 6) buildSummary();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function goStep(n) { renderBookingStep(n); }

// Step 1 — select service
function selectService(el, name, cat, price, dur) {
  document.querySelectorAll('.svc-sel-card').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  booking.service = name; booking.cat = cat;
  booking.price = price; booking.dur = dur;
}

// Step 2 — select specialist
function renderSpecialistSelector() {
  const g = document.getElementById('spec-sel-grid');
  if (!g) return;
  g.innerHTML = SPECIALISTS.slice(0, 6).map(s => `
    <div class="spec-sel-card" onclick="selectSpec(this,'${s.name}','${s.role}')">
      <img class="spec-sel-img" src="${s.img}" alt="${s.name}" loading="lazy">
      <p class="spec-sel-name">${s.name}</p>
      <p class="spec-sel-role">${s.role}</p>
      <p class="spec-sel-stars">★★★★★ ${s.rating}</p>
    </div>
  `).join('');
}

function selectSpec(el, name) {
  document.querySelectorAll('.spec-sel-card').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  booking.specialist = name;
}

// Step 3 — calendar
function buildCalendar() {
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  document.getElementById('cal-month-name').textContent = MONTHS[calMon] + ' ' + calYear;
  const firstDay = new Date(calYear, calMon, 1).getDay();
  const totalDays = new Date(calYear, calMon + 1, 0).getDate();
  let html = DAYS.map(d => `<div class="cal-head">${d}</div>`).join('');
  for (let i = 0; i < firstDay; i++) html += `<div class="cal-day empty"></div>`;
  for (let d = 1; d <= totalDays; d++) {
    const isPast = (calYear < 2025) || (calYear === 2025 && calMon < 2) || (calYear === 2025 && calMon === 2 && d < 18);
    const isToday = d === 18 && calMon === 2 && calYear === 2025;
    html += `<div class="cal-day${isToday ? ' today' : ''}${isPast ? ' disabled' : ''}" onclick="selectDay(this,${d})">${d}</div>`;
  }
  document.getElementById('cal-grid').innerHTML = html;
}

function changeMonth(dir) {
  calMon += dir;
  if (calMon > 11) { calMon = 0; calYear++; }
  if (calMon < 0)  { calMon = 11; calYear--; }
  buildCalendar();
}

function selectDay(el, d) {
  document.querySelectorAll('.cal-day').forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  const MONS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  booking.date = `${d} ${MONS[calMon]} ${calYear}`;
}

// Step 4 — time slots
function buildTimeSlots() {
  const times = ['9:00 AM','9:30 AM','10:00 AM','10:30 AM','11:00 AM','11:30 AM','12:00 PM','1:00 PM','1:30 PM','2:00 PM','2:30 PM','3:00 PM','3:30 PM','4:00 PM','4:30 PM','5:00 PM'];
  const unavail = [2, 5, 8, 11];
  document.getElementById('time-slots').innerHTML = times.map((t, i) =>
    `<div class="time-btn${unavail.includes(i) ? ' unavail' : ''}" onclick="selectTime(this,'${t}')">${t}</div>`
  ).join('');
}

function selectTime(el, t) {
  document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('sel'));
  el.classList.add('sel');
  booking.time = t;
}

// Step 5 — addons
function renderAddons() {
  const g = document.getElementById('addon-grid');
  if (!g) return;
  g.innerHTML = ADDONS.map(a => `
    <div class="addon-card" onclick="toggleAddon(this,'${a.name}',${a.price})">
      <div class="addon-check"></div>
      <div>
        <p class="addon-name">${a.name}</p>
        <p class="addon-price">+AED ${a.price}</p>
        <p class="addon-dur">${a.dur}</p>
      </div>
    </div>
  `).join('');
}

function toggleAddon(el, name, price) {
  el.classList.toggle('sel');
  const check = el.querySelector('.addon-check');
  if (el.classList.contains('sel')) {
    check.textContent = '✓';
    booking.addons.push(name);
    booking.addonsTotal += price;
  } else {
    check.textContent = '';
    booking.addons = booking.addons.filter(a => a !== name);
    booking.addonsTotal -= price;
  }
}

// Step 6 — summary
function buildSummary() {
  const total = booking.price + booking.addonsTotal;
  document.getElementById('sum-box').innerHTML = `
    <div class="sum-row"><span class="sum-label">Service</span><span class="sum-val">${booking.service || '—'}</span></div>
    <div class="sum-row"><span class="sum-label">Category</span><span class="sum-val">${booking.cat || '—'}</span></div>
    <div class="sum-row"><span class="sum-label">Duration</span><span class="sum-val">${booking.dur || '—'}</span></div>
    <div class="sum-row"><span class="sum-label">Specialist</span><span class="sum-val">${booking.specialist || '—'}</span></div>
    <div class="sum-row"><span class="sum-label">Date</span><span class="sum-val">${booking.date || '—'}</span></div>
    <div class="sum-row"><span class="sum-label">Time</span><span class="sum-val">${booking.time || '—'}</span></div>
    <div class="sum-row"><span class="sum-label">Add-ons</span><span class="sum-val">${booking.addons.length ? booking.addons.join(', ') : 'None'}</span></div>
    <div class="sum-row"><span class="sum-label">Service Price</span><span class="sum-val">AED ${booking.price || 0}</span></div>
    ${booking.addonsTotal ? `<div class="sum-row"><span class="sum-label">Add-ons Total</span><span class="sum-val">AED ${booking.addonsTotal}</span></div>` : ''}
    <div class="sum-total">
      <span class="sum-total-label">Total</span>
      <span class="sum-total-val">AED ${total || 0}</span>
    </div>`;
}

/* ═══════════════════════════
   PAYMENT
═══════════════════════════ */
function syncPaymentPage() {
  const total = booking.price + booking.addonsTotal;
  const tax = Math.round(total * 0.05 * 100) / 100;
  const grand = total + tax;

  setText('pay-svc',   booking.service   || 'Balayage & Color');
  setText('pay-spec',  booking.specialist|| 'Sofia Laurent');
  setText('pay-dt',    booking.date && booking.time ? booking.date + ' · ' + booking.time : '—');
  setText('pay-dur',   booking.dur       || '2.5 hrs');
  setText('pay-addons',booking.addons.length ? booking.addons.join(', ') : 'None');
  setText('pay-sub',   `AED ${total || 450}`);
  setText('pay-tax',   `AED ${tax || 22.5}`);
  setText('pay-grand', `AED ${grand || 472.5}`);
}

function setPayMethod(btn) {
  document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function setText(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = val;
}

/* ═══════════════════════════
   CONFIRMATION
═══════════════════════════ */
function syncConfirmation() {
  setText('cf-svc',  booking.service    || 'Balayage & Color');
  setText('cf-spec', booking.specialist || 'Sofia Laurent');
  setText('cf-dt',   booking.date && booking.time ? booking.date + ' · ' + booking.time : '18 Apr 2025 · 3:00 PM');
}

/* ═══════════════════════════
   PROFILE TABS
═══════════════════════════ */
function showProfileTab(tabId, linkEl) {
  document.querySelectorAll('[data-tab]').forEach(t => t.style.display = 'none');
  const tab = document.getElementById('ptab-' + tabId);
  if (tab) tab.style.display = 'block';
  document.querySelectorAll('.ps-nav a').forEach(a => a.classList.remove('active'));
  if (linkEl) linkEl.classList.add('active');
}

/* ═══════════════════════════
   FAQ
═══════════════════════════ */
function toggleFaq(qEl) {
  qEl.classList.toggle('open');
  const ans = qEl.nextElementSibling;
  ans.classList.toggle('open');
}

/* ═══════════════════════════
   MARQUEE DUPLICATE
   (double content for seamless loop)
═══════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const track = document.querySelector('.marquee-track');
  if (track) {
    track.innerHTML += track.innerHTML;
  }
});
