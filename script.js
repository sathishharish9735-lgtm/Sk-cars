/* 1. Paste your Supabase details here (see supabase-setup.sql and the steps I gave you). */
var SUPABASE_URL = 'PASTE_YOUR_SUPABASE_URL_HERE';
var SUPABASE_KEY = 'PASTE_YOUR_ANON_PUBLIC_KEY_HERE';
/* 2. Put your real phone number here. */
var PHONE = '+91 00000 00000';

var ON = SUPABASE_URL.indexOf('http') === 0;
var TEL = 'tel:' + PHONE.replace(/\s/g, '');
var JSONH = {'Content-Type': 'application/json'};
var adminPwd = '';
var cars = document.getElementById('cars'), seen = {}, cm = {};
document.getElementById('cn2').href = TEL;

function api(path, opt) {
  opt = opt || {};
  opt.headers = Object.assign({apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY}, opt.headers || {});
  return fetch(SUPABASE_URL + path, opt);
}
function row(dl, k, v) {
  if (!v) return;
  var dt = document.createElement('dt'); dt.textContent = k;
  var dd = document.createElement('dd'); dd.textContent = v;
  dl.appendChild(dt); dl.appendChild(dd);
}
function addCar(id, d, append) {
  if (seen[id]) return;
  seen[id] = 1;
  var card = document.createElement('div'); card.className = 'car';
  var top;
  if (d.img) { top = document.createElement('img'); top.src = d.img; top.alt = d.title; }
  else { top = document.createElement('div'); top.className = 'pic'; top.textContent = 'Photos coming soon'; }
  var b = document.createElement('div'); b.className = 'b';
  var t = document.createElement('b'); t.textContent = d.title;
  var s = document.createElement('span'); s.textContent = d.year + ' · ' + d.fuel + ' · ' + d.km + ' km';
  var det = document.createElement('details');
  var sm = document.createElement('summary'); sm.textContent = 'VIEW DETAILS';
  var dl = document.createElement('dl');
  row(dl, 'Year', d.year); row(dl, 'Fuel', d.fuel); row(dl, 'Gearbox', d.gear);
  row(dl, 'Driven', d.km + ' km'); row(dl, 'Owners', d.owners); row(dl, 'Colour', d.color);
  row(dl, 'Insurance', d.ins); row(dl, 'Accidents', d.acc); row(dl, 'Service history', d.svc);
  row(dl, 'Keys', d.keys); row(dl, 'Features', d.feat); row(dl, 'Condition', d.notes);
  row(dl, 'Price', 'Call for price'); row(dl, 'Seller phone', d.phone);
  var a = document.createElement('a'); a.className = 'enq';
  var p1 = d.phone ? d.phone : PHONE;
  a.href = 'tel:' + p1.replace(/\s/g, ''); a.textContent = 'CALL ' + p1;
  det.appendChild(sm); det.appendChild(dl); det.appendChild(a);
  b.appendChild(t); b.appendChild(s); b.appendChild(det);
  card.appendChild(top); card.appendChild(b);
  cm[id] = card;
  if (append) cars.appendChild(card); else cars.insertBefore(card, cars.firstChild);
  mkDel(id);
}
function mkDel(id) {
  var c = cm[id];
  if (!c || c.querySelector('.del')) return;
  var x = document.createElement('button'); x.type = 'button'; x.className = 'del'; x.textContent = 'REMOVE THIS CAR';
  x.onclick = function () {
    if (x.dataset.sure !== '1') { x.dataset.sure = '1'; x.textContent = 'TAP AGAIN TO CONFIRM'; return; }
    if (!ON) { c.remove(); delete cm[id]; delete seen[id]; unkeep(id); return; }
    api('/rest/v1/rpc/admin_delete', {method: 'POST', headers: JSONH, body: JSON.stringify({listing_id: id, pwd: adminPwd})})
      .then(function (r) { return r.json(); })
      .then(function (ok) { if (ok === true) { c.remove(); delete cm[id]; delete seen[id]; } else x.textContent = 'COULD NOT REMOVE'; })
      .catch(function () { x.textContent = 'COULD NOT REMOVE'; });
  };
  c.querySelector('.b').appendChild(x);
}
/* Sample cars. Add more here, each with a photo file in the same folder. */
[{"id": "sample1", "title": "Maruthi Suzuki", "year": "2012", "fuel": "Diesel", "km": "96000", "owners": "2nd owner", "gear": "Manual", "color": "White", "ins": "Third party", "acc": "Minor", "svc": "Partial", "keys": "2 keys", "feat": "AC, Airbags, Music system, Sunroof", "phone": "8870923744", "notes": "", "img": "car1.jpg"}].forEach(function (x) { addCar(x.id, x, true); });

[{"id": "sample2", "title": "Hyundai i10", "year": "2010", "fuel": "Petrol", "km": "69300", "owners": "2nd owner", "gear": "Manual", "color": "White", "ins": "Comprehensive", "acc": "Minor", "svc": "Partial", "keys": "2 keys", "feat": "AC, Airbags, Music system, Sunroof", "phone": "9487278667", "notes": "", "img": "car2.jpg"}].forEach(function (x) { addCar(x.id, x, true); });

/* Until the database is connected, cars are kept on this device so they stay after a refresh. */
function mine() { try { return JSON.parse(localStorage.getItem('skcars_mine') || '[]'); } catch (e) { return []; } }
function keep(d) { try { var a = mine(); a.push(d); localStorage.setItem('skcars_mine', JSON.stringify(a)); } catch (e) {} }
function unkeep(id) { try { localStorage.setItem('skcars_mine', JSON.stringify(mine().filter(function (x) { return x.id !== id; }))); } catch (e) {} }
function thumb(f, cb) {
  if (!f) { cb(''); return; }
  var r = new FileReader();
  r.onload = function () {
    var im = new Image();
    im.onload = function () {
      var w = Math.min(600, im.width), h = Math.round(im.height * w / im.width), c = document.createElement('canvas');
      c.width = w; c.height = h; c.getContext('2d').drawImage(im, 0, 0, w, h); cb(c.toDataURL('image/jpeg', 0.7));
    };
    im.onerror = function () { cb(''); };
    im.src = r.result;
  };
  r.onerror = function () { cb(''); };
  r.readAsDataURL(f);
}
if (!ON) mine().forEach(function (d) { addCar(d.id, d); });
var first = true;
function load() {
  if (!ON) return;
  api('/rest/v1/listings?select=*&order=created_at.desc').then(function (r) { return r.json(); }).then(function (rows) {
    if (!Array.isArray(rows)) return;
    var ids = {};
    rows.forEach(function (d) { ids[d.id] = 1; addCar(d.id, d, first); mkDel(d.id); });
    Object.keys(cm).forEach(function (k) { if (!ids[k] && k.indexOf('sample') !== 0) { cm[k].remove(); delete cm[k]; delete seen[k]; } });
    first = false;
  }).catch(function () {});
}
load();
setInterval(load, 30000);

function save(d, lead, files) {
  if (!ON) return;
  var up = files.length
    ? api('/storage/v1/object/car-photos/' + d.id + '.jpg', {method: 'POST', headers: {'Content-Type': files[0].type || 'image/jpeg'}, body: files[0]})
        .then(function (r) { return r.ok ? SUPABASE_URL + '/storage/v1/object/public/car-photos/' + d.id + '.jpg' : ''; })
        .catch(function () { return ''; })
    : Promise.resolve('');
  up.then(function (url) {
    var pub = Object.assign({}, d, {img: url});
    return api('/rest/v1/listings', {method: 'POST', headers: Object.assign({Prefer: 'return=minimal'}, JSONH), body: JSON.stringify(pub)})
      .then(function () { lead.id = d.id; return api('/rest/v1/leads', {method: 'POST', headers: Object.assign({Prefer: 'return=minimal'}, JSONH), body: JSON.stringify(lead)}); });
  }).catch(function () {});
}
function check(p) {
  if (!ON) return Promise.resolve(p === '2468');
  return api('/rest/v1/rpc/admin_check', {method: 'POST', headers: JSONH, body: JSON.stringify({pwd: p})})
    .then(function (r) { return r.json(); }).then(function (x) { return x === true; }).catch(function () { return false; });
}

var ph = document.getElementById('ph'), pv = document.getElementById('pv'), fs = document.getElementById('f'),
    menu = document.getElementById('menu'), bg = document.getElementById('bg');
ph.addEventListener('change', function () {
  pv.innerHTML = '';
  Array.prototype.slice.call(ph.files, 0, 8).forEach(function (f) {
    var i = document.createElement('img'); i.alt = 'Selected car photo'; i.src = URL.createObjectURL(f); pv.appendChild(i);
  });
});
function show(k) {
  ['home', 'sell', 'buy'].forEach(function (n) { document.getElementById('v-' + n).hidden = n !== k; });
  document.getElementById('contact').hidden = k === 'home';
  menu.hidden = true; bg.setAttribute('aria-expanded', 'false'); window.scrollTo(0, 0);
}
bg.onclick = function () { menu.hidden = !menu.hidden; bg.setAttribute('aria-expanded', String(!menu.hidden)); };
document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { show(b.dataset.go); }; });
document.querySelectorAll('.back').forEach(function (b) { b.onclick = function () { show('home'); }; });
document.getElementById('home').onclick = function (e) { e.preventDefault(); show('home'); };
document.getElementById('tobuy').onclick = function (e) { e.preventDefault(); show('buy'); };
document.getElementById('adm').onclick = function () {
  var m = document.getElementById('amsg'), pw = document.getElementById('pw');
  show('buy'); m.hidden = true;
  if (document.body.classList.contains('admin')) { document.body.classList.remove('admin'); adminPwd = ''; return; }
  pw.hidden = false; document.getElementById('pwi').focus();
};
document.getElementById('pw').onsubmit = function (e) {
  e.preventDefault();
  var form = this, i = document.getElementById('pwi'), m = document.getElementById('amsg'), p = i.value;
  check(p).then(function (ok) {
    if (ok) { adminPwd = p; document.body.classList.add('admin'); form.hidden = true; i.value = ''; m.hidden = true; }
    else { m.hidden = false; m.textContent = 'Wrong password. Try again.'; i.value = ''; }
  });
};
fs.addEventListener('submit', function (e) {
  e.preventDefault();
  var v = function (i) { return document.getElementById(i).value.trim(); };
  var id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  var files = Array.prototype.slice.call(ph.files, 0, 8);
  var feats = Array.prototype.slice.call(document.querySelectorAll('.ft:checked')).map(function (c) { return c.value; }).join(', ');
  var d = {id: id, title: v('m'), year: v('y'), km: v('km'), fuel: v('fu'), owners: v('ow'), gear: v('tr'), notes: v('nt'), phone: v('p'),
           color: v('co'), ins: v('ins'), acc: v('acc'), svc: v('svc'), keys: v('kys'), feat: feats, img: ''};
  var lead = {email: v('em'), call_time: v('ct'), state: v('rs'), name: v('nm'), city: v('ci'), phone: v('p'), expected: v('ex'), notes: v('nt')};
  thumb(files[0], function (u) {
    d.img = u; addCar(id, d); if (!ON) keep(d);
    document.getElementById('done').style.display = 'block';
    save(d, lead, files);
  });
});
