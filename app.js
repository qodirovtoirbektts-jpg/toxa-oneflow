const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentyabr', 'oktyabr', 'noyabr', 'dekabr'];
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dateText = (d) => `${d.getFullYear()}-yil ${d.getDate()}-${months[d.getMonth()]}`;

const units = ['', 'bir', 'ikki', 'uch', 'toʻrt', 'besh', 'olti', 'yetti', 'sakkiz', 'toʻqqiz'];
const tens = ['', 'oʻn', 'yigirma', 'oʻttiz', 'qirq', 'ellik', 'oltmish', 'yetmish', 'sakson', 'toʻqson'];
// Summani soʻz bilan yozish (shartnomalarda qavs ichida yoziladi)
function words(n) {
  if (!n) return 'nol';
  const three = (x) => [x >= 100 ? `${units[Math.floor(x / 100)]} yuz` : '', tens[Math.floor(x / 10) % 10], units[x % 10]].filter(Boolean).join(' ');
  const parts = [];
  [[1e9, 'milliard'], [1e6, 'million'], [1e3, 'ming'], [1, '']].forEach(([v, name]) => {
    const c = Math.floor(n / v) % 1000;
    if (c) parts.push(`${three(c)}${name ? ` ${name}` : ''}`);
  });
  return parts.join(' ');
}

const templates = {
  xizmat: {
    title: 'Xizmat koʻrsatish shartnomasi', a: 'Bajaruvchi', b: 'Buyurtmachi', subject: 'Xizmat nomi',
    body: (d) => [`${d.a} (keyingi oʻrinlarda «Bajaruvchi») bir tomondan, ${d.b} (keyingi oʻrinlarda «Buyurtmachi») ikkinchi tomondan, quyidagilar haqida ushbu shartnomani tuzdilar.`,
      `<b>1. Shartnoma predmeti.</b> Bajaruvchi Buyurtmachi uchun quyidagi xizmatni koʻrsatadi: ${d.subject}.`,
      `<b>2. Narx va toʻlov.</b> Xizmat narxi ${d.sum} (${d.sumWords}) soʻm. ${d.prepay ? `Buyurtmachi shartnoma imzolangandan keyin 3 kun ichida 50% oldindan toʻlaydi, qolgan qismini xizmat qabul qilingandan keyin toʻlaydi.` : 'Buyurtmachi toʻliq summani xizmat qabul qilingandan keyin 5 kun ichida toʻlaydi.'}`,
      `<b>3. Muddat.</b> Xizmat ${d.due}gacha koʻrsatiladi.`]
  },
  ijara: {
    title: 'Turar-joy ijarasi shartnomasi', a: 'Ijaraga beruvchi', b: 'Ijarachi', subject: 'Uy-joy manzili',
    body: (d) => [`${d.a} (keyingi oʻrinlarda «Ijaraga beruvchi») va ${d.b} (keyingi oʻrinlarda «Ijarachi») quyidagilar haqida ushbu shartnomani tuzdilar.`,
      `<b>1. Ijara obyekti.</b> Ijaraga beruvchi Ijarachiga yashash uchun quyidagi uy-joyni vaqtincha foydalanishga beradi: ${d.subject}.`,
      `<b>2. Ijara haqi.</b> Oylik ijara haqi ${d.sum} (${d.sumWords}) soʻm, har oyning 5-sanasigacha toʻlanadi. ${d.prepay ? 'Ijarachi shartnoma imzolanganda bir oylik ijara haqi miqdorida garov puli toʻlaydi.' : ''} Kommunal toʻlovlar Ijarachi zimmasida.`,
      `<b>3. Muddat.</b> Shartnoma ${d.due}gacha amal qiladi.`]
  },
  oldi: {
    title: 'Tovar oldi-sotdi shartnomasi', a: 'Sotuvchi', b: 'Xaridor', subject: 'Tovar nomi va miqdori',
    body: (d) => [`${d.a} (keyingi oʻrinlarda «Sotuvchi») va ${d.b} (keyingi oʻrinlarda «Xaridor») quyidagilar haqida ushbu shartnomani tuzdilar.`,
      `<b>1. Tovar.</b> Sotuvchi Xaridorga quyidagi tovarni sotadi: ${d.subject}.`,
      `<b>2. Narx.</b> Tovarning umumiy narxi ${d.sum} (${d.sumWords}) soʻm. ${d.prepay ? '50% oldindan, qolgan qismi tovar topshirilganda toʻlanadi.' : 'Toʻlov tovar topshirilganda toʻliq amalga oshiriladi.'}`,
      `<b>3. Topshirish.</b> Tovar ${d.due}gacha Xaridorga topshiriladi. Tovar sifati boʻyicha eʼtirozlar 7 kun ichida qabul qilinadi.`]
  }
};

function render() {
  const f = $('#bForm');
  const t = templates[f.elements.tpl.value];
  $('#subjectField').firstChild.textContent = t.subject;
  f.elements.a.previousSibling.textContent = t.a;
  f.elements.b.previousSibling.textContent = t.b;
  const sum = Number(f.elements.sum.value.replace(/\D/g, '')) || 0;
  const due = f.elements.date.value ? new Date(`${f.elements.date.value}T00:00`) : null;
  const d = {
    a: `<span class="fill">${esc(f.elements.a.value.trim() || '___')}</span>`,
    b: `<span class="fill">${esc(f.elements.b.value.trim() || '___')}</span>`,
    subject: `<span class="fill">${esc(f.elements.subject.value.trim() || '___')}</span>`,
    sum: `<span class="fill">${sum ? fmt(sum) : '___'}</span>`,
    sumWords: sum ? words(sum) : '___',
    due: `<span class="fill">${due ? dateText(due) : '___'}</span>`,
    prepay: f.elements.prepay.checked
  };
  const today = new Date();
  $('#paper').innerHTML = `
    <h3>${t.title} № ${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}/1</h3>
    <p class="p-meta"><span>Toshkent shahri</span><span>${dateText(today)}</span></p>
    ${t.body(d).map((p) => `<p>${p}</p>`).join('')}
    <div class="signs"><div><small>${t.a}</small><span class="line"></span></div><div><small>${t.b}</small><span class="line" id="bSign"></span></div></div>`;
}

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3600);
}

function send() {
  const f = $('#bForm');
  if (!f.elements.b.value.trim() || !f.elements.subject.value.trim() || !f.elements.date.value) {
    toast('Mijoz, predmet va muddatni toʻldiring.');
    return;
  }
  const btn = $('#sendBtn');
  btn.disabled = true;
  const steps = $$('#status li');
  steps.forEach((s, i) => s.classList.toggle('done', i === 0));
  [1, 2, 3].forEach((i) => setTimeout(() => {
    steps[i].classList.add('done');
    if (i === 3) {
      $('#bSign').innerHTML = `<em>${esc(f.elements.b.value.trim())}</em>`;
      toast('Mijoz imzoladi. PDF ikkala tomonga yuborildi.');
      btn.disabled = false;
    }
  }, i * 1100));
}

document.addEventListener('DOMContentLoaded', () => {
  const due = new Date();
  due.setDate(due.getDate() + 14);
  $('#dueDate').value = `${due.getFullYear()}-${String(due.getMonth() + 1).padStart(2, '0')}-${String(due.getDate()).padStart(2, '0')}`;
  const samples = { xizmat: '500 dona tashrif qogʻozi chop etish', ijara: 'Toshkent, Chilonzor tumani, 9-kvartal, 14-uy, 32-xonadon', oldi: '20 dona ofis stuli, «Tayanch» modeli' };
  const sums = { xizmat: '1 200 000', ijara: '4 500 000', oldi: '18 600 000' };
  $('#tpl').addEventListener('change', (e) => {
    $('#bForm').elements.subject.value = samples[e.target.value];
    $('#bForm').elements.sum.value = sums[e.target.value];
    $$('#status li').forEach((s, i) => s.classList.toggle('done', i === 0));
  });
  $('#bForm').addEventListener('input', render);
  $('#bForm').addEventListener('change', render);
  $('#bForm').elements.sum.addEventListener('blur', (e) => { const v = Number(e.target.value.replace(/\D/g, '')); e.target.value = v ? fmt(v) : ''; });
  $('#sendBtn').addEventListener('click', send);
  render();

  const modal = $('#signup');
  const open = () => { modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false'); setTimeout(() => $('#suForm').elements.name.focus(), 50); };
  const close = () => { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); };
  $$('[data-signup]').forEach((b) => b.addEventListener('click', open));
  modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('[data-close]')) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
  $('#suForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.elements.name.value.trim();
    const digits = f.elements.phone.value.replace(/\D/g, '');
    const err = f.querySelector('.form-error');
    if (name.length < 2) { err.textContent = 'Kompaniya yoki ismingizni yozing.'; f.elements.name.focus(); return; }
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith('998')))) {
      err.textContent = 'Telefon raqam toʻliq emas. Masalan: +998 90 123 45 67';
      f.elements.phone.focus();
      return;
    }
    err.textContent = '';
    f.reset();
    close();
    toast('Bu UI namunasi — haqiqiy SMS yuborilmaydi.');
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (o) => {
    $('#nav').classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.innerHTML = `<i class="fa-solid fa-${o ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
});

window.__words = words;
