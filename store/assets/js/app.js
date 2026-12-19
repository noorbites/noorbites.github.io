/* NOOR storefront — app */
(function () {
  const CART_KEY = 'noor_cart_v1';
  const LAST_ORDER = 'noor_last_order';
  const state = { d: null, cart: load() };

  /* ---------- utils ---------- */
  function load() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { return {}; }
  }
  function save() { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); }
  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, html) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  const cur = () => (state.d && state.d.meta.currency) || 'ج.م';
  function money(n) { return Number(n).toLocaleString('en-US') + ' ' + cur(); }
  function byId(id) { return state.d.products.find(p => p.id === id); }
  function catById(id) { return state.d.categories.find(c => c.id === id); }
  function esc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
  }
  function wa(text) {
    return 'https://wa.me/' + state.d.meta.whatsapp + '?text=' + encodeURIComponent(text);
  }

  /* ---------- icons ---------- */
  const I = {
    cart: '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    plus: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.42 1.28 4.86L2 22l5.3-1.32a9.9 9.9 0 0 0 4.74 1.2c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.32-1.94 1.36-.54.06-1.02.24-3.44-.82-2.9-1.28-4.72-4.32-4.86-4.52-.14-.2-1.14-1.6-1.1-3.02.04-1.42.8-2.1 1.08-2.38.28-.28.6-.34.8-.34.2 0 .4 0 .58.02.2.02.44-.06.68.54.24.6.82 2.06.9 2.2.06.14.1.3.02.48-.1.18-.16.3-.32.46-.16.16-.34.36-.48.48-.16.16-.32.32-.14.62.18.3.8 1.34 1.72 2.16 1.18 1.06 2.16 1.38 2.46 1.54.3.16.48.14.66-.08.18-.22.76-.9.96-1.2.2-.3.4-.24.68-.14.28.1 1.74.82 2.04.96.3.14.5.22.58.34.06.12.06.7-.18 1.38Z"/></svg>',
    check: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    truck: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7h10v9H3zM13 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/></svg>',
    clock: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    chef: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10a3.5 3.5 0 1 1 1.2-6.8A3.7 3.7 0 0 1 12 2.4a3.7 3.7 0 0 1 3.8.8A3.5 3.5 0 1 1 17 10z"/><path d="M7 10v9h10v-9"/><path d="M7 15h10"/></svg>'
  };

  /* ---------- header / footer ---------- */
  function cartCount() { return Object.values(state.cart).reduce((a, b) => a + b, 0); }
  function paintCount() {
    const n = cartCount();
    document.querySelectorAll('.cart-count').forEach(c => { c.textContent = n; c.hidden = n === 0; });
  }

  function header() {
    const host = $('#hdr'); if (!host) return;
    const page = document.body.dataset.page;
    const on = k => (page === k ? ' class="on"' : '');
    host.innerHTML = `
      <div class="notice">${esc(state.d.meta.placeholderNotice)}</div>
      <header class="hdr">
        <div class="hdr-in">
          <a class="brand" href="index.html" aria-label="نور">
            <img src="assets/img/noor-logo.png" alt="NOOR">
            <span class="brand-txt"><span class="brand-name">NOOR</span><span class="brand-sub">BITES &amp; CATERING</span></span>
          </a>
          <nav class="nav">
            <a href="index.html"${on('home')}>الرئيسية</a>
            <a href="category.html?cat=catering">الأقسام</a>
            <a href="index.html#about">عن نور</a>
            <a href="index.html#contact">تواصل</a>
          </nav>
          <div class="hdr-actions">
            <a class="icon-btn" href="cart.html" aria-label="السلة">${I.cart}<span class="cart-count" hidden>0</span></a>
            <button class="icon-btn burger" id="burger" aria-label="القائمة">${I.menu}</button>
          </div>
        </div>
        <div class="drawer" id="drawer">
          ${state.d.categories.map(c => `<a href="category.html?cat=${c.id}"><span>${esc(c.title)}</span><small>${esc(c.sub)}</small></a>`).join('')}
          <a href="cart.html"><span>السلة</span><small>${cartCount()} صنف</small></a>
        </div>
      </header>`;
    $('#burger').addEventListener('click', () => $('#drawer').classList.toggle('open'));
    paintCount();
  }

  function footer() {
    const host = $('#ftr'); if (!host) return;
    const m = state.d.meta;
    host.innerHTML = `
      <footer class="ftr" id="contact">
        <div class="wrap ftr-in">
          <div>
            <div class="brand" style="margin-bottom:12px">
              <img src="assets/img/noor-logo.png" alt="NOOR" style="width:44px;height:44px;border-radius:6px">
              <span class="brand-txt"><span class="brand-name">NOOR</span><span class="brand-sub">BITES &amp; CATERING</span></span>
            </div>
            <p>${esc(m.tagline)} — تحضير يومي وطلبات مناسبات.<br>${esc(m.hours)}</p>
          </div>
          <div>
            <h5>الأقسام</h5>
            <ul>${state.d.categories.map(c => `<li><a href="category.html?cat=${c.id}">${esc(c.title)}</a></li>`).join('')}</ul>
          </div>
          <div>
            <h5>تواصل وطلب</h5>
            <ul>
              <li><a href="tel:+20${m.phone.slice(1)}">${esc(m.phone)}</a></li>
              <li><a href="${wa('مرحباً نور، عايز أستفسر عن الطلبات')}" target="_blank" rel="noopener">واتساب</a></li>
              <li><a href="cart.html">السلة والطلب</a></li>
            </ul>
          </div>
        </div>
        <div class="wrap ftr-bottom">
          <span>© ${new Date().getFullYear()} NOOR — نسخة معاينة</span>
          <span>الأسعار والصور مبدئية</span>
        </div>
      </footer>`;
  }

  /* ---------- cards ---------- */
  function catCard(c) {
    const n = state.d.products.filter(p => p.cat === c.id).length;
    return `<a class="cat" href="category.html?cat=${c.id}">
      <div class="cat-img"><img src="${c.image}" alt="${esc(c.title)}" loading="lazy">${c.placeholder ? '<span class="ph-tag">صورة مبدئية</span>' : ''}</div>
      <div class="cat-body">
        <h3>${esc(c.title)}</h3><small>${esc(c.sub)}</small>
        <p>${esc(c.desc)}</p>
        <div class="go"><span>${n} منتج</span><span>${I.arrow}</span></div>
      </div></a>`;
  }

  function prodCard(p) {
    return `<article class="card">
      <a class="card-img" href="product.html?id=${p.id}">
        <img src="${p.image}" alt="${esc(p.name)}" loading="lazy">
        ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ''}
        ${p.placeholder ? '<span class="ph-tag">صورة مبدئية</span>' : ''}
      </a>
      <div class="card-body">
        <h3><a href="product.html?id=${p.id}">${esc(p.name)}</a></h3>
        <div class="desc">${esc(p.desc)}</div>
        <div class="meta">${p.weight ? `<span class="chip">${esc(p.weight)}</span>` : ''}${p.serves ? `<span class="chip">${esc(p.serves)}</span>` : ''}</div>
        <div class="card-foot">
          <div><span class="price">${money(p.price)}</span><span class="price-ask">السعر من الداش بورد</span></div>
          <button class="add" data-add="${p.id}" aria-label="أضف ${esc(p.name)} للسلة">${I.plus}</button>
        </div>
      </div>
    </article>`;
  }

  function bindAdds(root) {
    (root || document).querySelectorAll('[data-add]').forEach(b => {
      b.addEventListener('click', e => {
        e.preventDefault();
        addToCart(b.dataset.add, 1);
        toast(`تمت الإضافة للسلة — <a href="cart.html">اعرض السلة</a>`);
      });
    });
  }

  /* ---------- cart ---------- */
  function addToCart(id, qty) {
    state.cart[id] = (state.cart[id] || 0) + qty;
    if (state.cart[id] < 1) delete state.cart[id];
    save(); paintCount();
  }
  function setQty(id, qty) {
    if (qty < 1) delete state.cart[id]; else state.cart[id] = qty;
    save(); paintCount();
  }
  function items() {
    return Object.keys(state.cart).map(id => {
      const p = byId(id); if (!p) return null;
      const qty = state.cart[id];
      return { p, qty, total: p.price * qty };
    }).filter(Boolean);
  }
  function subtotal() { return items().reduce((a, i) => a + i.total, 0); }

  /* ---------- toast ---------- */
  let toastT;
  function toast(html) {
    let t = $('#toast');
    if (!t) { t = el('div', 'toast'); t.id = 'toast'; document.body.appendChild(t); }
    t.innerHTML = html; t.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* ---------- pages ---------- */
  function pageHome() {
    $('#cats').innerHTML = state.d.categories.map(catCard).join('');
    const best = state.d.products.filter(p => p.badge).slice(0, 6);
    const list = best.length ? best : state.d.products.slice(0, 6);
    $('#best').innerHTML = list.map(prodCard).join('');
    bindAdds($('#best'));
  }

  function pageCategory() {
    const id = new URLSearchParams(location.search).get('cat') || state.d.categories[0].id;
    const c = catById(id) || state.d.categories[0];
    const list = state.d.products.filter(p => p.cat === c.id);
    document.title = c.title + ' — NOOR';
    $('#catHead').innerHTML = `
      <div class="crumb"><a href="index.html">الرئيسية</a><span>·</span><span>${esc(c.title)}</span></div>
      <h1>${esc(c.title)}</h1>
      <p>${esc(c.desc)}</p>
      <div class="count">${list.length} منتج في القسم</div>`;
    $('#strip').innerHTML = state.d.categories.map(x =>
      `<a class="pill${x.id === c.id ? ' on' : ''}" href="category.html?cat=${x.id}">${esc(x.title)}</a>`).join('');
    $('#grid').innerHTML = list.map(prodCard).join('');
    bindAdds($('#grid'));
  }

  function pageProduct() {
    const id = new URLSearchParams(location.search).get('id');
    const p = byId(id) || state.d.products[0];
    const c = catById(p.cat);
    document.title = p.name + ' — NOOR';
    $('#pdp').innerHTML = `
      <div class="pdp-img"><img src="${p.image}" alt="${esc(p.name)}">${p.placeholder ? '<span class="ph-tag">صورة مبدئية</span>' : ''}</div>
      <div>
        <div class="crumb"><a href="index.html">الرئيسية</a><span>·</span><a href="category.html?cat=${c.id}">${esc(c.title)}</a></div>
        <h1>${esc(p.name)}</h1>
        <p class="desc">${esc(p.desc)}</p>
        <div class="meta">
          ${p.weight ? `<span class="chip">${esc(p.weight)}</span>` : ''}
          ${p.serves ? `<span class="chip">يكفي ${esc(p.serves)}</span>` : ''}
          <span class="chip">تحضير يومي</span>
        </div>
        <div class="pdp-price"><span class="price">${money(p.price)}</span><span class="price-ask">السعر يظهر من الداش بورد</span></div>
        <div class="pdp-actions">
          <div class="qty"><button id="minus" aria-label="أقل">−</button><input id="qty" value="1" inputmode="numeric" aria-label="الكمية"><button id="plus" aria-label="أكثر">+</button></div>
          <button class="btn btn-primary" id="addBtn">أضف للسلة ${I.cart}</button>
          <a class="btn btn-ghost" target="_blank" rel="noopener" href="${wa('مرحباً نور، عايز أطلب: ' + p.name)}">${I.wa} اطلب على واتساب</a>
        </div>
        <div class="note-box"><b>ملاحظات الطلب:</b> المنتجات بتتحضر يوم الطلب. للمناسبات والكميات الكبيرة، ابعت الطلب قبلها بـ ٢٤ ساعة على الأقل — هنأكدلك الميعاد على واتساب.</div>
      </div>`;
    const q = $('#qty');
    $('#plus').onclick = () => q.value = Math.min(99, (+q.value || 1) + 1);
    $('#minus').onclick = () => q.value = Math.max(1, (+q.value || 1) - 1);
    $('#addBtn').onclick = () => { addToCart(p.id, Math.max(1, +q.value || 1)); toast('تمت الإضافة للسلة — <a href="cart.html">اعرض السلة</a>'); };
    // sticky bar
    const bar = el('div', 'sticky-bar on', `<span class="price">${money(p.price)}</span><button class="btn btn-primary btn-sm">أضف للسلة</button>`);
    document.body.appendChild(bar); document.body.classList.add('has-bar');
    bar.querySelector('button').onclick = () => { addToCart(p.id, Math.max(1, +q.value || 1)); toast('تمت الإضافة للسلة — <a href="cart.html">اعرض السلة</a>'); };
  }

  function pageCart() {
    const list = items();
    if (!list.length) {
      $('#cartBody').innerHTML = `<div class="empty"><h3>السلة فاضية</h3><p>اختار من أقسام نور وابدأ طلبك.</p><a class="btn btn-primary" href="index.html">اتفرج على الأقسام</a></div>`;
      return;
    }
    $('#cartBody').innerHTML = `
      <div class="cart-grid">
        <div class="lines">
          ${list.map(i => `<div class="line">
            <img src="${i.p.image}" alt="">
            <div>
              <h4>${esc(i.p.name)}</h4>
              <small>${esc(i.p.weight || '')}${i.p.serves ? ' · يكفي ' + esc(i.p.serves) : ''}</small>
              <div class="qty" data-id="${i.p.id}">
                <button data-step="-1" aria-label="أقل">−</button>
                <input value="${i.qty}" inputmode="numeric" aria-label="الكمية">
                <button data-step="1" aria-label="أكثر">+</button>
              </div>
            </div>
            <div class="line-right">
              <span class="price line-total">${money(i.total)}</span>
              <button class="rm" data-rm="${i.p.id}">شيل</button>
            </div>
          </div>`).join('')}
        </div>
        <div class="summary">
          <h3>ملخص الطلب</h3>
          <div class="row"><span>عدد الأصناف</span><span>${list.length}</span></div>
          <div class="row"><span>الإجمالي الفرعي</span><span class="line-total">${money(subtotal())}</span></div>
          <div class="row"><span>التوصيل</span><span>بيتحدد حسب المنطقة</span></div>
          <div class="row total"><span>الإجمالي</span><span>${money(subtotal())}</span></div>
          <a class="btn btn-primary btn-block" href="checkout.html">كمّل الطلب ${I.arrow}</a>
          <p class="tiny">الطلب بيتبعت على واتساب نور للتأكيد. الدفع كاش عند الاستلام أو تحويل إنستاباي / فودافون كاش.</p>
        </div>
      </div>`;
    $('#cartBody').querySelectorAll('[data-step]').forEach(b => b.onclick = () => {
      const id = b.closest('.qty').dataset.id;
      setQty(id, (state.cart[id] || 0) + Number(b.dataset.step));
      pageCart();
    });
    $('#cartBody').querySelectorAll('.qty input').forEach(inp => inp.onchange = () => {
      const id = inp.closest('.qty').dataset.id;
      setQty(id, Math.max(1, parseInt(inp.value, 10) || 1));
      pageCart();
    });
    $('#cartBody').querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { setQty(b.dataset.rm, 0); pageCart(); });
  }

  function pageCheckout() {
    const list = items();
    const m = state.d.meta;
    if (!list.length) {
      $('#coBody').innerHTML = `<div class="empty" style="margin:24px 0"><h3>السلة فاضية</h3><p>ضيف أصناف الأول وبعدين كمّل الطلب.</p><a class="btn btn-primary" href="index.html">اتفرج على الأقسام</a></div>`;
      return;
    }
    const today = new Date();
    const iso = today.toISOString().slice(0, 10);
    $('#coBody').innerHTML = `
      <div class="co-grid">
        <form class="formcard" id="coForm" novalidate>
          <h3>بيانات التوصيل</h3>
          <div class="field"><label for="f-name">الاسم</label><input id="f-name" autocomplete="name" placeholder="اسمك الكامل"></div>
          <div class="two">
            <div class="field"><label for="f-phone">الموبايل</label><input id="f-phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"></div>
            <div class="field"><label for="f-area">المنطقة</label><input id="f-area" list="areas" placeholder="اختار أو اكتب"><datalist id="areas">${m.areas.map(a => `<option value="${esc(a)}">`).join('')}</datalist></div>
          </div>
          <div class="field"><label for="f-addr">العنوان بالتفصيل</label><input id="f-addr" autocomplete="street-address" placeholder="شارع، رقم العمارة، الدور، علامة مميزة"><div class="hint">العنوان الغلط بيأخر الطلب — اكتب علامة مميزة.</div></div>
          <div class="two">
            <div class="field"><label for="f-date">يوم التوصيل</label><input id="f-date" type="date" min="${iso}" value="${iso}"></div>
            <div class="field"><label for="f-slot">الميعاد</label><select id="f-slot">${m.slots.map(s => `<option>${esc(s)}</option>`).join('')}</select></div>
          </div>
          <div class="field"><label for="f-notes">ملاحظات</label><textarea id="f-notes" placeholder="طلبات خاصة، حساسية، أو أي تفاصيل للمناسبة"></textarea></div>

          <h3 style="margin-top:22px">طريقة الدفع</h3>
          <div class="pays">
            <label class="pay"><input type="radio" name="pay" value="cash" checked><span><b>كاش عند الاستلام</b><small>بتدفع للمندوب وقت التسليم.</small></span></label>
            <label class="pay"><input type="radio" name="pay" value="instapay"><span><b>إنستاباي</b><small>تحويل على ${esc(m.instapay)} — الطلب بيتأكد بعد التحويل.</small></span></label>
            <label class="pay"><input type="radio" name="pay" value="vodafone"><span><b>فودافون كاش</b><small>تحويل على ${esc(m.vodafoneCash)} — الطلب بيتأكد بعد التحويل.</small></span></label>
          </div>
          <div class="transfer" id="transferBox">
            <h4>بيانات التحويل</h4>
            <div class="acc"><span>إنستاباي</span><span>${esc(m.instapay)}</span></div>
            <div class="acc"><span>فودافون كاش</span><span>${esc(m.vodafoneCash)}</span></div>
            <div class="acc"><span>المبلغ</span><span>${money(subtotal())}</span></div>
            <p>حوّل المبلغ، وبعدها ابعت الطلب على واتساب ومعاه صورة التحويل — هنأكد الطلب أول ما التحويل يوصل.</p>
            ${m.transferPlaceholder ? '<p style="color:#A2824A"><b>تنبيه:</b> بيانات التحويل دي مبدئية للمعاينة وبتتغير من الداش بورد قبل النشر.</p>' : ''}
          </div>
          <div id="formErr" style="color:#A33;font-size:12px;margin-top:12px"></div>
          <button class="btn btn-primary btn-block" type="submit" style="margin-top:16px">${I.wa} ابعت الطلب على واتساب</button>
          <p class="tiny" style="font-size:11px;color:var(--muted);margin-top:10px;text-align:center">هنفتح واتساب برسالة فيها تفاصيل الطلب — تراجعها وتبعتها بنفسك.</p>
        </form>

        <div class="summary">
          <h3>طلبك</h3>
          ${list.map(i => `<div class="row"><span>${i.qty} × ${esc(i.p.name)}</span><span class="line-total">${money(i.total)}</span></div>`).join('')}
          <div class="row"><span>التوصيل</span><span>بيتحدد حسب المنطقة</span></div>
          <div class="row total"><span>الإجمالي</span><span>${money(subtotal())}</span></div>
          <p class="tiny">الدفع كاش عند الاستلام أو تحويل إنستاباي / فودافون كاش. الطلب بيتأكد على واتساب.</p>
        </div>
      </div>`;

    const form = $('#coForm');
    const box = $('#transferBox');
    form.querySelectorAll('input[name=pay]').forEach(r => r.onchange = () => {
      box.classList.toggle('on', form.querySelector('input[name=pay]:checked').value !== 'cash');
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const v = {
        name: $('#f-name').value.trim(),
        phone: $('#f-phone').value.trim(),
        area: $('#f-area').value.trim(),
        addr: $('#f-addr').value.trim(),
        date: $('#f-date').value,
        slot: $('#f-slot').value,
        notes: $('#f-notes').value.trim(),
        pay: form.querySelector('input[name=pay]:checked').value
      };
      const errs = [];
      if (v.name.length < 2) errs.push('اكتب الاسم');
      if (!/^01[0125][0-9]{8}$/.test(v.phone.replace(/\s|-/g, ''))) errs.push('رقم الموبايل مش صحيح (01xxxxxxxxx)');
      if (!v.area) errs.push('اكتب المنطقة');
      if (v.addr.length < 6) errs.push('اكتب العنوان بالتفصيل');
      if (!v.date) errs.push('اختار يوم التوصيل');
      if (errs.length) { $('#formErr').textContent = errs.join(' · '); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
      $('#formErr').textContent = '';
      const order = { v, list, total: subtotal(), ref: 'NOOR-' + Date.now().toString().slice(-6) };
      localStorage.setItem(LAST_ORDER, JSON.stringify(order));
      const msg = buildMessage(order);
      const link = wa(msg);
      const payLabel = { cash: 'كاش عند الاستلام', instapay: 'إنستاباي', vodafone: 'فودافون كاش' }[v.pay];
      document.querySelector('main .wrap').innerHTML = `
        <div class="done">
          <div class="ok">${I.check}</div>
          <h1>طلبك جاهز للإرسال</h1>
          <p>افتح واتساب وابعت الرسالة الجاهزة لنور — الطلب بيتأكد أول ما نور يرد.</p>
          <a class="btn btn-primary" href="${link}" target="_blank" rel="noopener">${I.wa} افتح واتساب وابعت الطلب</a>
          <div class="order-ref">رقم الطلب: ${order.ref}</div>
          <div class="transfer on" style="text-align:start;margin-top:20px">
            <h4>ملخص الطلب</h4>
            <div class="acc"><span>الاسم</span><span>${esc(v.name)}</span></div>
            <div class="acc"><span>الموبايل</span><span>${esc(v.phone)}</span></div>
            <div class="acc"><span>العنوان</span><span>${esc(v.addr)} — ${esc(v.area)}</span></div>
            <div class="acc"><span>الميعاد</span><span>${esc(fmtDate(v.date))} · ${esc(v.slot)}</span></div>
            <div class="acc"><span>الدفع</span><span>${payLabel}</span></div>
            <div class="acc"><span>الإجمالي</span><span>${money(order.total)}</span></div>
            ${v.pay !== 'cash' ? `<p>حوّل ${money(order.total)} على ${esc(v.pay === 'instapay' ? state.d.meta.instapay : state.d.meta.vodafoneCash)} وابعت صورة التحويل على نفس المحادثة.</p>` : '<p>الدفع كاش للمندوب وقت التسليم.</p>'}
          </div>
          <p style="margin-top:16px"><a href="index.html" style="color:var(--olive-d);text-decoration:underline;font-size:12.5px">رجوع للرئيسية</a></p>
        </div>`;
      const goBtn = document.querySelector('.done a.btn');
      if (goBtn) goBtn.addEventListener('click', () => { state.cart = {}; save(); paintCount(); });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function buildMessage(o) {
    const m = state.d.meta;
    const payLabel = { cash: 'كاش عند الاستلام', instapay: 'إنستاباي', vodafone: 'فودافون كاش' }[o.v.pay];
    const L = [];
    L.push('*طلب جديد من موقع نور*');
    L.push('رقم الطلب: ' + o.ref);
    L.push('———————————');
    L.push('الاسم: ' + o.v.name);
    L.push('الموبايل: ' + o.v.phone);
    L.push('العنوان: ' + o.v.addr + ' — ' + o.v.area);
    L.push('التوصيل: ' + fmtDate(o.v.date) + ' · ' + o.v.slot);
    L.push('الدفع: ' + payLabel);
    L.push('———————————');
    o.list.forEach(i => L.push('• ' + i.qty + ' × ' + i.p.name + (i.p.weight ? ' (' + i.p.weight + ')' : '') + ' = ' + i.total + ' ' + m.currency));
    L.push('———————————');
    L.push('الإجمالي: ' + o.total + ' ' + m.currency);
    if (o.v.notes) L.push('ملاحظات: ' + o.v.notes);
    return L.join('\n');
  }

  /* ---------- boot ---------- */
  fetch('data/products.json', { cache: 'no-store' })
    .then(r => r.json())
    .then(d => {
      state.d = d;
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
      if (!d.meta.showPrices) document.body.classList.add('prices-hidden');
      header(); footer();
      const page = document.body.dataset.page;
      if (page === 'home') pageHome();
      if (page === 'category') pageCategory();
      if (page === 'product') pageProduct();
      if (page === 'cart') pageCart();
      if (page === 'checkout') pageCheckout();
      document.body.classList.add('ready');
    })
    .catch(err => {
      document.body.insertAdjacentHTML('afterbegin', '<p style="padding:20px;color:#A33">تعذر تحميل بيانات المتجر.</p>');
      console.error(err);
    });
})();
