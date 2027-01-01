document.documentElement.classList.add('js');

// ── Store links ──────────────────────────────────────────────────────────
// Phones get a link that opens the store app directly. The plain web
// listing pages (play.google.com / apps.apple.com) are slow on mobile data
// and often stall inside in-app browsers (Instagram, Facebook), which is
// what made the buttons feel broken on phones.
var PLAY_ID = 'com.connorosterberg.eatabq';
var PLAY_WEB = 'https://play.google.com/store/apps/details?id=' + PLAY_ID;
var APPLE_WEB = 'https://apps.apple.com/us/app/eat-abq/id6792827854';
var ua = navigator.userAgent || '';
var isAndroid = /android/i.test(ua);
var isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// Chrome/most Android browsers and webviews: an intent URL opens the Play
// Store app; if it can't, the browser falls back to the web listing.
var PLAY_PHONE = 'intent://details?id=' + PLAY_ID + '#Intent;scheme=market;package=com.android.vending;S.browser_fallback_url=' + encodeURIComponent(PLAY_WEB) + ';end';
document.querySelectorAll('.js-store').forEach(function(a){
  var kind = a.getAttribute('data-store');
  if (kind === 'auto') {
    // Nav button: straight to this phone's store, or to the badges on desktop.
    if (isAndroid) a.href = PLAY_PHONE;
    else if (isIOS) a.href = APPLE_WEB;
    return;
  }
  if (kind === 'google' && isAndroid) a.href = PLAY_PHONE;
});

// ── Categories: single source of truth, matches the app's FoodCategory.kt ──
var CATEGORIES = [
  {key:'mexican',       emoji:'🌮', label:'Mexican',           wheelLabel:'Mexican',  color:'#E53935'},
  {key:'new_mexican',   emoji:'🌶️', label:'New Mexican',       wheelLabel:'New Mex',  color:'#00897B'},
  {key:'american',      emoji:'🍔', label:'American & BBQ',    wheelLabel:'American', color:'#1565C0'},
  {key:'asian',         emoji:'🍜', label:'Asian',             wheelLabel:'Asian',    color:'#2E7D32'},
  {key:'pizza',         emoji:'🍕', label:'Pizza',             wheelLabel:'Pizza',    color:'#6A1B9A'},
  {key:'italian',       emoji:'🍝', label:'Italian',           wheelLabel:'Italian',  color:'#00695C'},
  {key:'brewery',       emoji:'🍸', label:'Bars & Brews',      wheelLabel:'Bars',     color:'#F57F17'},
  {key:'indian',        emoji:'🍛', label:'Indian',            wheelLabel:'Indian',   color:'#4527A0'},
  {key:'mediterranean', emoji:'🥙', label:'Mediterranean',     wheelLabel:'Med-East', color:'#0277BD'},
  {key:'seafood',       emoji:'🍣', label:'Seafood & Sushi',   wheelLabel:'Seafood',  color:'#006064'},
  {key:'vegan',         emoji:'🌱', label:'Vegan',             wheelLabel:'Vegan',    color:'#558B2F'},
  {key:'dessert',       emoji:'🍰', label:'Dessert',           wheelLabel:'Dessert',  color:'#AD1457'},
  {key:'other',         emoji:'🍽️', label:'Other',             wheelLabel:'Other',    color:'#455A64'}
];

// Real, well-rated ABQ restaurants per category (snapshot of the app's
// catalog) so the demo spin shows a genuine result. Refresh now and then.
var SAMPLES = {
  mexican:       [{n:'Fiesta Azul Tequila House',type:'Mexican',s:5.0,p:'normal'},{n:'Taqueria Los Cuchillos',type:'Mexican',s:5.0,p:'normal'},{n:'La Loteria',type:'Mexican',s:4.9,p:'cheap'}],
  new_mexican:   [{n:'Spirits of Old Town',type:'New Mexican',s:4.9,p:'normal'},{n:"Billy's New Mexican Style Kitchen",type:'New Mexican',s:4.8,p:'cheap'},{n:"Papa Frank's",type:'New Mexican',s:4.8,p:'cheap'}],
  american:      [{n:'Barelas Farmhouse & Kitchen',type:'Farm-to-Table',s:5.0,p:'normal'},{n:'Heavy Burgers 505',type:'Burgers',s:5.0,p:'cheap'},{n:'J&J Cafe',type:'American',s:5.0,p:'normal'}],
  asian:         [{n:'Bangkok Vegan',type:'Thai',s:4.8,p:'normal'},{n:'Banh Me & U',type:'Vietnamese',s:4.8,p:'normal'},{n:'K Style Kitchen',type:'Korean',s:4.8,p:'normal'}],
  pizza:         [{n:'The Pizza Boss',type:'Pizza',s:5.0,p:'normal'},{n:'Roadrunner Pizza',type:'Pizza',s:4.9,p:'cheap'},{n:"Godfather's Pizza Express",type:'Pizza',s:4.8,p:'cheap'}],
  italian:       [{n:'Tulipani',type:'Italian',s:5.0,p:'normal'},{n:"M'tucci's Italian",type:'Italian',s:4.5,p:'normal'},{n:"Sal's Ristorante & Pizzeria",type:'Italian',s:4.5,p:'normal'}],
  brewery:       [{n:'Brew Lab 101 Beer & Cider Co.',type:'Brewery',s:4.9,p:'normal'},{n:'The Tap',type:'Taproom',s:4.8,p:'normal'},{n:'Boxing Bear Brewing Co.',type:'Brewery',s:4.7,p:'normal'}],
  indian:        [{n:'Fresh Fusion ABQ',type:'Indian',s:4.8,p:'cheap'},{n:'Maharaja Indian Cuisine',type:'Indian',s:4.7,p:'normal'},{n:'Kabab & Curry',type:'Indian',s:4.7,p:'normal'}],
  mediterranean: [{n:'Arabian Bites',type:'Mediterranean',s:4.9,p:'normal'},{n:'Anatolia',type:'Mediterranean',s:4.7,p:'normal'},{n:'Cafe Istanbul',type:'Mediterranean',s:4.6,p:'normal'}],
  seafood:       [{n:'Sushi Roller',type:'Seafood',s:5.0,p:'normal'},{n:'Mariscos Altamar',type:'Seafood',s:4.6,p:'normal'},{n:'Bento Sushi Japanese Restaurant',type:'Sushi',s:4.6,p:'normal'}],
  vegan:         [{n:'Buen Provecho',type:'Vegan',s:4.8,p:'cheap'},{n:'Lucky Goose',type:'Vegan',s:4.7,p:'normal'},{n:'Guava Tree Cafe',type:'Vegan',s:4.6,p:'cheap'}],
  dessert:       [{n:'Flying Roadrunner Bakery',type:'Bakery/Cafe',s:4.8,p:'normal'},{n:'Corrales Teas & Chocolates',type:'Candy Shop',s:4.8,p:'normal'},{n:"Pop Pop's Italian Ice & Exotic Snacks",type:'Ice Cream',s:4.9,p:'normal'}],
  other:         [{n:'Cafe del Sol',type:'Cafe',s:4.9,p:'normal'},{n:'XO Waffles & Crepes',type:'Crepes',s:4.8,p:'cheap'},{n:'Bike In Coffee',type:'Cafe',s:4.7,p:'normal'}]
};
var PRICE = {cheap:'$',normal:'$$',expensive:'$$$',very_expensive:'$$$$'};

function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function lum(hex){
  var n = parseInt(hex.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255].map(function(v){ v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
  return .2126 * rgb[0] + .7152 * rgb[1] + .0722 * rgb[2];
}

// ── Wheel: marquee rim, Zia hub, gold pointer (same build as the app) ──
var N = CATEGORIES.length, SEG = 360 / N, C = 200, R = 160;
var NS = 'http://www.w3.org/2000/svg';
function pt(r, a){ var t = (a - 90) * Math.PI / 180; return [C + r * Math.cos(t), C + r * Math.sin(t)]; }
var svg = '<svg class="wheel-svg" viewBox="0 0 400 400" aria-hidden="true">';
svg += '<circle class="rim" cx="200" cy="200" r="196"/>';
for (var b = 0; b < 26; b++) { var p = pt(180, b * 360 / 26); svg += '<circle class="bulb' + (b % 2 ? ' odd' : '') + '" cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="4.6"/>'; }
svg += '<circle class="gold-ring" cx="200" cy="200" r="164" fill="none" stroke-width="5"/>';
svg += '<g class="wheel-spin" id="wheelSpin">';
CATEGORIES.forEach(function(c, i){
  var a0 = i * SEG, a1 = (i + 1) * SEG, p0 = pt(R, a0), p1 = pt(R, a1);
  svg += '<path d="M200,200 L' + p0[0].toFixed(2) + ',' + p0[1].toFixed(2) + ' A' + R + ',' + R + ' 0 0 1 ' + p1[0].toFixed(2) + ',' + p1[1].toFixed(2) + ' Z" fill="' + c.color + '"/>';
});
CATEGORIES.forEach(function(c, i){ var p = pt(R, i * SEG); svg += '<line class="wheel-sep" x1="200" y1="200" x2="' + p[0].toFixed(2) + '" y2="' + p[1].toFixed(2) + '"/>'; });
CATEGORIES.forEach(function(c, i){
  var mid = (i + .5) * SEG, p = pt(104, mid), fill = lum(c.color) > .4 ? '#2b1a12' : '#fff';
  svg += '<text class="wheel-label" x="' + p[0].toFixed(2) + '" y="' + p[1].toFixed(2) + '" fill="' + fill + '" text-anchor="middle" dominant-baseline="central" transform="rotate(' + (mid - 90).toFixed(2) + ' ' + p[0].toFixed(2) + ' ' + p[1].toFixed(2) + ')">' + esc(c.wheelLabel) + '</text>';
});
svg += '</g>';
// Hub, as in the app: rim circle, primary disc with a thin gold ring, gold Zia (radius 0.7 x disc).
svg += '<circle class="hub-outer" cx="200" cy="200" r="38"/><circle class="hub-inner" cx="200" cy="200" r="31"/>';
svg += '<circle cx="200" cy="200" r="27.5" fill="none" stroke="var(--gold)" stroke-width="2"/>';
svg += '<svg x="178.3" y="178.3" width="43.4" height="43.4" style="color:var(--gold)"><use href="#zia"/></svg>';
svg += '<path class="pointer" d="M183,4 L217,4 L200,40 Z"/>';
svg += '</svg>';
var mount = document.getElementById('wheelMount');
mount.innerHTML = svg;
var spinG = document.getElementById('wheelSpin');

// ── Chips ──
var chips = document.getElementById('chips');
CATEGORIES.forEach(function(c, i){
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'chip'; btn.setAttribute('aria-pressed', 'false');
  btn.innerHTML = '<i style="background:' + c.color + '"></i>' + c.emoji + ' ' + esc(c.label);
  btn.addEventListener('click', function(){ spin(i); });
  chips.appendChild(btn);
});
document.getElementById('catCount').textContent = N;

// ── Spin ──
var deg = 0, spinning = false;
var spinBtn = document.getElementById('spinBtn'), result = document.getElementById('result');
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function render(cat){
  var cards = (SAMPLES[cat.key] || []).map(function(r){
    return '<article class="card"><div class="card-banner" style="background-color:' + cat.color + '">' +
      '<span class="pill-cat">' + cat.emoji + ' ' + esc(cat.label) + '</span>' + (r.type !== cat.label ? '<span class="pill-type">' + esc(r.type) + '</span>' : '') + '</div>' +
      '<div class="card-body"><div class="card-name">' + esc(r.n) + '</div>' +
      '<div class="card-meta"><svg aria-hidden="true"><use href="#star"/></svg><b>' + r.s.toFixed(1) + '</b><span>·</span><span>' + (PRICE[r.p] || '') + '</span></div></div></article>';
  }).join('');
  result.innerHTML = '<div class="result-inner"><div class="result-head"><small>The wheel landed on</small><strong>' + cat.emoji + ' ' + esc(cat.label) + '</strong></div>' +
    '<div class="cards">' + cards + '</div><p class="result-note">Real Albuquerque spots. The app shows up to 5 picks every spin, with hours and directions.</p></div>';
  // restart the entrance animation
  result.parentNode.classList.add('has-result');
  result.classList.remove('show'); void result.offsetWidth; result.classList.add('show');
}

function spin(target){
  if (spinning) return;
  spinning = true;
  spinBtn.disabled = true; spinBtn.textContent = 'Spinning…';
  var idx = (typeof target === 'number') ? target : Math.floor(Math.random() * N);
  // Land somewhere inside the chosen slice, not always dead center.
  var within = (target === undefined || typeof target !== 'number') ? (.15 + Math.random() * .7) : .5;
  var landing = (idx + within) * SEG;                 // angle under the pointer
  var want = (360 - landing) % 360;                   // wheel rotation mod 360 that puts it there
  var cur = ((deg % 360) + 360) % 360;
  deg += (reduce ? 0 : 1440) + ((want - cur + 360) % 360);
  spinG.style.transform = 'rotate(' + deg + 'deg)';
  document.querySelectorAll('.chip').forEach(function(ch, j){ ch.setAttribute('aria-pressed', j === idx ? 'true' : 'false'); });
  setTimeout(function(){
    render(CATEGORIES[idx]);
    spinning = false; spinBtn.disabled = false; spinBtn.textContent = 'Spin Again!';
  }, reduce ? 50 : 3450);
}
spinBtn.addEventListener('click', function(){ spin(); });
mount.addEventListener('click', function(){ spin(); });
mount.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); spin(); } });

// ── Theme tiles: same six looks as Settings › Choose your look ──
var THEMES = [
  {id:'sunset',    name:'Adobe Sunset',    tag:'Always light',       head:'linear-gradient(#FFC66B,#F8944A,#D9502F)', bg:'#FBF1E4', primary:'#C8412B', rim:'#7E2A3F', ink:'#3B2218'},
  {id:'night',     name:'Turquoise Night', tag:'Dark',               head:'linear-gradient(#1C2F5A,#8A4A78,#FF8A5B)', bg:'#10242A', primary:'#FF7A59', rim:'#0A1A20', ink:'#F4EAD9'},
  {id:'auto',      name:'Auto',            tag:'Default · follows your phone', head:'linear-gradient(90deg,#F8944A 50%,#8A4A78 50%)', bg:'linear-gradient(90deg,#FBF1E4 50%,#10242A 50%)', primary:'#C8412B', rim:'#7E2A3F', ink:'#3B2218'},
  {id:'red',       name:'Red Chile',       tag:'Restyled',           head:'linear-gradient(#F08A5D,#E0623F,#7E1A14)', bg:'#F7DDD3', primary:'#A8281C', rim:'#4F0F0B', ink:'#3A130E'},
  {id:'green',     name:'Green Chile',     tag:'Restyled',           head:'linear-gradient(#D4E58B,#78AE55,#2F6B3A)', bg:'#E4ECD2', primary:'#2F6B3A', rim:'#173C22', ink:'#1D2A14'},
  {id:'christmas', name:'Christmas',       tag:'Red + green by tab', head:'linear-gradient(90deg,#C93A26 50%,#2F6B3A 50%)', bg:'#F6EBDD', primary:'#A8281C', rim:'#173C22', ink:'#2E1A12'}
];
var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
var tiles = document.getElementById('tiles');
var metaTheme = document.querySelector('meta[name="theme-color"]');
function currentTheme(){ return document.documentElement.getAttribute('data-theme') || 'auto'; }
function setTheme(id, save){
  document.documentElement.setAttribute('data-theme', id);
  tiles.querySelectorAll('.tile').forEach(function(t){ var on = t.dataset.id === id; t.setAttribute('aria-checked', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
  var h2 = getComputedStyle(document.documentElement).getPropertyValue('--h2').trim();
  if (metaTheme && h2) metaTheme.setAttribute('content', h2);
  if (save) { try { localStorage.setItem('eatabq-theme', id); } catch (e) {} }
}
THEMES.forEach(function(t){
  var b = document.createElement('button');
  b.type = 'button'; b.className = 'tile'; b.dataset.id = t.id; b.setAttribute('role', 'radio');
  b.innerHTML = '<span class="check">' + CHECK + '</span>' +
    '<span class="mini" style="background:' + t.bg + '"><span class="m-head" style="background:' + t.head + '"></span>' +
    '<span class="m-wheel" style="border-color:' + t.rim + '"></span><span class="m-pill" style="background:' + t.primary + '"></span>' +
    '<span class="m-line" style="background:' + t.ink + '"></span></span><b>' + t.name + '</b><small>' + t.tag + '</small>';
  b.addEventListener('click', function(){ setTheme(t.id, true); });
  tiles.appendChild(b);
});
setTheme(currentTheme(), false);
// Radio group keyboard pattern: one Tab stop, arrow keys move and select.
tiles.addEventListener('keydown', function(e){
  var step = {ArrowRight:1, ArrowDown:1, ArrowLeft:-1, ArrowUp:-1}[e.key];
  if (!step) return;
  e.preventDefault();
  var all = Array.prototype.slice.call(tiles.querySelectorAll('.tile'));
  var next = all[(all.indexOf(document.activeElement) + step + all.length) % all.length];
  setTheme(next.dataset.id, true);
  next.focus();
});
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(){ setTheme(currentTheme(), false); });

// ── Live restaurant count (same public doc the app reads on launch) ──
fetch('https://firestore.googleapis.com/v1/projects/eat-abq/databases/(default)/documents/meta/restaurants_version')
  .then(function(r){ return r.json(); })
  .then(function(d){
    var count = d && d.fields && d.fields.count && d.fields.count.integerValue;
    if (count) document.getElementById('statRestaurants').textContent = Number(count).toLocaleString('en-US');
  })
  .catch(function(){ /* keep the static fallback */ });

// ── Scroll reveal ──
var rev = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && !reduce) {
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold: .12, rootMargin: '0px 0px -40px 0px'});
  rev.forEach(function(el){ io.observe(el); });
} else {
  rev.forEach(function(el){ el.classList.add('in'); });
}
