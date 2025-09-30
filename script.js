// ===== Hidden constants (not shown to users) =====
const FX_SAR_PER_USD = 3.75;      // exchange rate
const RATE_USD_PER_KG = 15.9;     // shipping rate per kg (USD)
const COMMISSION_RATE = 0.10;     // 10%
const COMMISSION_MIN  = 300;      // min commission (SAR)
const VOL_DIVISOR     = 5000;     // volumetric divisor (cm^3 / 5000)

// Elements
const productNameInput = document.getElementById('productName');
const productPriceInput = document.getElementById('productPrice');
const actualWeightInput = document.getElementById('actualWeight');
const enableVolInput    = document.getElementById('enableVolumetric');
const lengthInput = document.getElementById('length');
const widthInput  = document.getElementById('width');
const heightInput = document.getElementById('height');

const calculateBtn = document.getElementById('calculateBtn');
const resetBtn     = document.getElementById('resetBtn');
const resultCard   = document.getElementById('resultCard');

const commissionAmount = document.getElementById('commissionAmount');
const commissionNote   = document.getElementById('commissionNote');
const shippingCost     = document.getElementById('shippingCost');
const shippingNote     = document.getElementById('shippingNote');
const totalAmount      = document.getElementById('totalAmount');
const whatsappLink     = document.getElementById('whatsappLink');
const dimensionsSection= document.getElementById('dimensionsSection');

// === English-digit formatting ===
const nfEN = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
const formatSAR = (v) => `${nfEN.format(v)} ريال`;

// Helpers
const toNum = (v) => {
  const n = Number(String(v ?? '').replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

// Toggle volumetric dims
enableVolInput.addEventListener('change', () => {
  dimensionsSection.style.display = enableVolInput.checked ? 'block' : 'none';
});

// Commission
function calcCommission(price) {
  const pct = price * COMMISSION_RATE;
  const commission = Math.max(pct, COMMISSION_MIN);
  return {
    commission,
    note: commission === COMMISSION_MIN ? '(الحد الأدنى للعمولة)' : '(10% من سعر المنتج)',
  };
}

// Volumetric kg
function calcVolumetricKg(l, w, h) {
  if (!l || !w || !h) return 0;
  return (l * w * h) / VOL_DIVISOR; // cm / 5000
}

// Shipping (SAR, internal USD/rate hidden)
function calcShippingSar() {
  const wKg = toNum(actualWeightInput.value);
  if (!wKg) return { sar: 0, note: 'لم يتم إدخال وزن فعلي.' };

  let note = 'تم الاحتساب حسب الوزن الفعلي/الحجمي.';
  let chargeable = wKg;

  if (enableVolInput.checked) {
    const l = toNum(lengthInput.value);
    const w = toNum(widthInput.value);
    const h = toNum(heightInput.value);
    const vol = calcVolumetricKg(l, w, h);
    if (vol && vol > wKg) {
      chargeable = vol;
      note = `احتُسب الوزن الحجمي ${nfEN.format(vol)} كجم بدلًا من الفعلي ${nfEN.format(wKg)} كجم`;
    }
  }

  const usd = chargeable * RATE_USD_PER_KG; // hidden
  const sar = usd * FX_SAR_PER_USD;         // display in SAR
  return { sar, note };
}

function calculateAll() {
  const name  = (productNameInput.value || '').trim();
  const price = toNum(productPriceInput.value);

  if (!name)  { alert('يرجى إدخال اسم المنتج أو الرابط'); productNameInput.focus(); return; }
  if (!price) { alert('يرجى إدخال سعر صحيح للمنتج'); productPriceInput.focus(); return; }

  // Commission
  const { commission, note: cNote } = calcCommission(price);

  // Shipping
  const { sar: shipSar, note: sNote } = calcShippingSar();

  // Total
  const total = price + commission + shipSar;

  // Output (English digits)
  commissionAmount.textContent = formatSAR(commission);
  commissionNote.textContent   = cNote;

  shippingCost.textContent = formatSAR(shipSar);
  shippingNote.textContent = shipSar ? sNote : 'لم يتم احتساب الشحن (أدخل الوزن/الأبعاد).';

  totalAmount.textContent = formatSAR(total);

  // WhatsApp message (English digits)
  const message = [
    'مرحباً، أريد طلب المنتج التالي:',
    '',
    `📦 المنتج: ${name}`,
    `💰 سعر المنتج: ${formatSAR(price)}`,
    `💼 العمولة: ${formatSAR(commission)}`,
    shipSar ? `🚚 الشحن: ${formatSAR(shipSar)}` : '',
    `🧾 الإجمالي: ${formatSAR(total)}`
  ].filter(Boolean).join('\n');

  whatsappLink.href = `https://wa.me/966557978956?text=${encodeURIComponent(message)}`;

  resultCard.style.display = 'block';
  resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetForm() {
  productNameInput.value = '';
  productPriceInput.value = '';
  actualWeightInput.value = '';
  enableVolInput.checked = false;
  lengthInput.value = widthInput.value = heightInput.value = '';
  dimensionsSection.style.display = 'none';
  resultCard.style.display = 'none';
}

// Events
calculateBtn.addEventListener('click', calculateAll);
resetBtn.addEventListener('click', resetForm);

// Small UX touches
document.querySelectorAll('.market').forEach(m => {
  m.addEventListener('mouseenter', () => m.style.transform = 'translateY(-4px) scale(1.02)');
  m.addEventListener('mouseleave', () => m.style.transform = 'translateY(0) scale(1)');
});

// Navbar hide/show on scroll
let lastScrollY = window.scrollY;
window.addEventListener('scroll', () => {
  const navbar = document.querySelector('.navbar');
  const y = window.scrollY;
  navbar.style.transform = (y > lastScrollY && y > 100) ? 'translateY(-100%)' : 'translateY(0)';
  lastScrollY = y;
});

// Pulse WhatsApp FAB
setInterval(() => {
  const fab = document.querySelector('.whatsapp-fab');
  if (!fab) return;
  fab.style.animation = 'none';
  setTimeout(() => { fab.style.animation = 'pulse 1s ease-in-out'; }, 100);
}, 10000);

const style = document.createElement('style');
style.textContent = '@keyframes pulse {0%{transform:scale(1)}50%{transform:scale(1.1)}100%{transform:scale(1)}}';
document.head.appendChild(style);

// ===== FAQ accordion =====
document.querySelectorAll('.faq-item').forEach(item => {
  const btn = item.querySelector('.faq-q');
  const ans = item.querySelector('.faq-a');
  btn?.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    // close others
    document.querySelectorAll('.faq-item.open').forEach(o => {
      if (o !== item) {
        o.classList.remove('open');
        const a = o.querySelector('.faq-a');
        const b = o.querySelector('.faq-q');
        if (a) a.hidden = true;
        if (b) b.setAttribute('aria-expanded', 'false');
      }
    });
    // toggle current
    item.classList.toggle('open', !isOpen);
    ans.hidden = isOpen;
    btn.setAttribute('aria-expanded', String(!isOpen));
  });
});

// Open specific FAQ via hash (e.g., #faq-q3)
if (location.hash && location.hash.startsWith('#faq-q')) {
  const btn = document.querySelector(location.hash);
  const item = btn?.closest('.faq-item');
  const ans  = item?.querySelector('.faq-a');
  if (item && ans && btn) {
    item.classList.add('open');
    ans.hidden = false;
    btn.setAttribute('aria-expanded','true');
    item.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
