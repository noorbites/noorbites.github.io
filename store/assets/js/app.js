/* ============================================================
   NOOR — BITES & CATERING  ·  storefront app (direction B)
   data: data/products.json   ·   cart: localStorage
   ============================================================ */
(function () {
  'use strict';

  var CART_KEY = 'noor_cart_v1';
  var ORDER_KEY = 'noor_last_order';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  var state = { d: null, cart: loadCart() };

  /* ---------------- utils ---------------- */
  function loadCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(state.cart)); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function toAr(v) { return String(v).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function num(n) {
    return toAr(Number(n).toLocaleString('en-US')).replace(/,/g, '٬');
  }
  function cur() { return (state.d && state.d.meta.currency) || 'ج.م'; }
  function showPrices() { return !state.d || state.d.meta.showPrices !== false; }
  function priceHTML(n) {
    if (!showPrices()) return '<span class="price-ask">السعر على واتساب</span>';
    return '<span class="price">' + num(n) + '<i>' + cur() + '</i></span>';
  }
  function moneyText(n) { return showPrices() ? num(n) + ' ' + cur() : '—'; }
  function byId(id) { return state.d.products.filter(function (p) { return p.id === id; })[0]; }
  function catById(id) { return state.d.categories.filter(function (c) { return c.id === id; })[0]; }
  function catCount(id) { return state.d.products.filter(function (p) { return p.cat === id; }).length; }
  function minPrice(id) {
    var l = state.d.products.filter(function (p) { return p.cat === id; }).map(function (p) { return p.price; });
    return l.length ? Math.min.apply(null, l) : 0;
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var a = iso.split('-');
    return a[2] + '/' + a[1] + '/' + a[0];
  }
  function wa(text) {
    return 'https://wa.me/' + state.d.meta.whatsapp + '?text=' + encodeURIComponent(text);
  }

  /* ---------------- icons ---------------- */
  var I = {
    cart: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 7h12l-1.2 11.2a2 2 0 0 1-2 1.8H9.2a2 2 0 0 1-2-1.8L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    plus: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2c-5.5 0-9.96 4.46-9.96 9.96 0 1.76.46 3.42 1.28 4.86L2 22l5.3-1.32a9.9 9.9 0 0 0 4.74 1.2c5.5 0 9.96-4.46 9.96-9.96S17.54 2 12.04 2Zm5.8 14.06c-.24.68-1.4 1.32-1.94 1.36-.54.06-1.02.24-3.44-.82-2.9-1.28-4.72-4.32-4.86-4.52-.14-.2-1.14-1.6-1.1-3.02.04-1.42.8-2.1 1.08-2.38.28-.28.6-.34.8-.34.2 0 .4 0 .58.02.2.02.44-.06.68.54.24.6.82 2.06.9 2.2.06.14.1.3.02.48-.1.18-.16.3-.32.46-.16.16-.34.36-.48.48-.16.16-.32.32-.14.62.18.3.8 1.34 1.72 2.16 1.18 1.06 2.16 1.38 2.46 1.54.3.16.48.14.66-.08.18-.22.76-.9.96-1.2.2-.3.4-.24.68-.14.28.1 1.74.82 2.04.96.3.14.5.22.58.34.06.12.06.7-.18 1.38Z"/></svg>',
    check: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
  };

  /* ---------------- cart state ---------------- */
  function cartCount() {
    return Object.keys(state.cart).reduce(function (a, k) { return a + state.cart[k]; }, 0);
  }
  function items() {
    return Object.keys(state.cart).map(function (id) {
      var p = byId(id);
      if (!p) return null;
      var qty = state.cart[id];
      return { p: p, qty: qty, total: p.price * qty };
    }).filter(Boolean);
  }
  function subtotal() { return items().reduce(function (a, i) { return a + i.total; }, 0); }
  function addToCart(id, qty) {
    state.cart[id] = (state.cart[id] || 0) + qty;
    if (state.cart[id] < 1) delete state.cart[id];
    saveCart(); paintCart();
  }
  function setQty(id, qty) {
    if (qty < 1) delete state.cart[id]; else state.cart[id] = qty;
    saveCart(); paintCart();
  }
  function paintCart() {
    var n = cartCount();
    $$('.cart-count').forEach(function (c) {
      c.textContent = toAr(n);
      if (n === 0) c.setAttribute('hidden', ''); else c.removeAttribute('hidden');
    });
    var bar = $('#cartbar');
    if (!bar) return;
    var page = document.body.dataset.page;
    var hide = n === 0 || page === 'cart' || page === 'checkout' || page === 'order';
    if (hide) { bar.classList.remove('on'); return; }
    var first = items()[0];
    bar.innerHTML =
      '<div class="l"><b>' + (n === 1 ? 'صنف واحد في السلة' : toAr(n) + ' أصناف في السلة') + '</b>' +
      '<span class="sum">' + (showPrices() ? moneyText(subtotal()) : first.p.name) + '</span></div>' +
      '<a class="go" href="cart.html">اعرض السلة</a>';
    bar.classList.add('on');
  }

  /* ---------------- toast ---------------- */
  var toastT;
  function toast(html) {
    var t = $('#toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
    t.className = 'toast';
    t.innerHTML = html;
    requestAnimationFrame(function () { t.classList.add('on'); });
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, 3000);
  }
  function bindAdds(root) {
    $$('[data-add]', root || document).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        addToCart(b.dataset.add, 1);
        b.classList.add('added');
        setTimeout(function () { b.classList.remove('added'); }, 900);
        toast('اتضاف للسلة — <a href="cart.html">اعرض السلة</a>');
      });
    });
  }

  /* ---------------- chrome ---------------- */
  function header() {
    var host = $('#hdr'); if (!host) return;
    host.innerHTML =
      '<div class="top"><div class="top-in">' +
        '<a class="brand" href="index.html" aria-label="نور">' +
          '<span class="stamp"><img src="assets/img/noor-logo.png" alt=""></span>' +
          '<span class="brand-txt"><b>NOOR</b><small>BITES &amp; CATERING</small></span>' +
        '</a>' +
        '<a class="cartpill" href="cart.html">السلة <b class="cart-count" hidden>٠</b></a>' +
      '</div></div>';
  }

  function footer() {
    var host = $('#ftr'); if (!host) return;
    var m = state.d.meta;
    host.innerHTML =
      '<footer><div class="f-in">' +
        '<div class="f-top">' +
          '<span class="brand-txt"><b style="font-size:14px">NOOR</b><small>BITES &amp; CATERING</small></span>' +
          '<div class="f-links">' +
            '<a href="' + wa('مرحباً نور، عايز أستفسر عن الطلبات') + '" target="_blank" rel="noopener">واتساب</a>' +
            '<a href="tel:+20' + esc(m.phone.slice(1)) + '">' + esc(m.phone) + '</a>' +
          '</div>' +
        '</div>' +
        '<div class="f-cats">' + state.d.categories.map(function (c) {
          return '<a href="category.html?cat=' + c.id + '">' + esc(c.title) + '</a>';
        }).join('') + '</div>' +
        '<p class="fine">' + esc(m.tagline) + ' · ' + esc(m.hours) + '<br>' +
          (m.placeholderMode ? esc(m.placeholderNotice) : '') + '</p>' +
      '</div></footer>';
  }

  /* ---------------- cards ---------------- */
  function card(p, i) {
    return '<article class="card">' +
      '<div class="c-top"><span class="c-num">' + toAr(pad(i + 1)) + '</span>' +
        '<button class="add" data-add="' + p.id + '" aria-label="أضف ' + esc(p.name) + ' للسلة">' + I.plus + '</button></div>' +
      '<h3><a href="product.html?id=' + p.id + '">' + esc(p.name) + '</a></h3>' +
      '<div class="meta">' + esc([p.weight, p.serves].filter(Boolean).join(' · ')) + '</div>' +
      '<div class="c-foot">' + priceHTML(p.price) + '</div>' +
    '</article>';
  }
  function pad(n) { return n < 10 ? '0' + n : String(n); }

  /* ---------------- pages ---------------- */
  function pageHome() {
    var m = state.d.meta;
    var best = state.d.products.filter(function (p) { return p.badge; });
    if (!best.length) best = state.d.products.slice(0, 4);
    best = best.slice(0, 4);

    $('#main').innerHTML =
      '<section class="hero">' +
        '<span class="mono">' + esc(m.tagline) + '</span>' +
        '<h1>مناسبات<span>بطعم البيت</span></h1>' +
        '<p class="sub">اختار من الأقسام، ضيف للسلة، وابعت طلبك على واتساب في دقيقة — كاش أو تحويل.</p>' +
        '<div class="cta">' +
          '<a class="btn-gold" href="category.html?cat=' + state.d.categories[0].id + '">اطلب دلوقتي</a>' +
          '<a class="btn-ghost" href="#cats">شوف الأقسام</a>' +
        '</div>' +
        '<div class="stats">' +
          '<div class="stat"><b>' + toAr(state.d.categories.length) + '</b><span>أقسام</span></div>' +
          '<div class="stat"><b>' + toAr(state.d.products.length) + '</b><span>صنف</span></div>' +
          '<div class="stat"><b>٢</b><span>طريقة دفع</span></div>' +
        '</div>' +
      '</section>' +

      '<div class="head" id="cats"><h2>الأقسام</h2><a href="category.html?cat=' + state.d.categories[0].id + '">كل الأصناف</a></div>' +
      '<div class="rail">' + state.d.categories.map(function (c, i) {
        return '<a class="tile' + (i === 0 ? ' gold' : '') + '" href="category.html?cat=' + c.id + '">' +
          '<div class="t-top"><span>' + toAr(pad(i + 1)) + '</span><i>←</i></div>' +
          '<div><b>' + esc(c.title) + '</b><small>' + esc(c.sub) + '</small></div>' +
          '<div class="t-bot"><span>' + toAr(catCount(c.id)) + ' أصناف</span>' +
            '<span>' + (showPrices() ? 'يبدأ ' + moneyText(minPrice(c.id)) : 'السعر على واتساب') + '</span></div>' +
        '</a>';
      }).join('') + '</div>' +

      '<div class="head"><h2>الأكثر طلباً</h2><a href="category.html?cat=' + state.d.categories[0].id + '">شوف الكل</a></div>' +
      '<div class="grid">' + best.map(card).join('') + '</div>' +

      '<div class="head"><h2>الطلب في ٣ خطوات</h2></div>' +
      '<div class="steps">' +
        '<div class="step"><span class="n">٠١</span><div><b>اختار الأصناف</b><small>من الخمس أقسام، بالقطعة أو بالكيلو.</small></div></div>' +
        '<div class="step"><span class="n">٠٢</span><div><b>اكتب بيانات التوصيل</b><small>الاسم، الموبايل، العنوان والميعاد.</small></div></div>' +
        '<div class="step"><span class="n">٠٣</span><div><b>ابعت على واتساب</b><small>رسالة جاهزة بكل الطلب — كاش أو تحويل.</small></div></div>' +
      '</div>';

    bindAdds($('#main'));
  }

  function pageCategory() {
    var id = new URLSearchParams(location.search).get('cat') || state.d.categories[0].id;
    var c = catById(id) || state.d.categories[0];
    var list = state.d.products.filter(function (p) { return p.cat === c.id; });
    document.title = c.title + ' — NOOR';

    var feat = list.filter(function (p) { return p.badge; })[0] || list[0];

    $('#main').innerHTML =
      '<section class="cat-head">' +
        '<div class="crumb"><a href="index.html">الرئيسية</a><em>/</em><span>' + esc(c.title) + '</span></div>' +
        '<h1>' + esc(c.title) + '</h1>' +
        '<p>' + esc(c.desc) + '</p>' +
        '<div class="count">' + toAr(list.length) + ' أصناف في القسم</div>' +
      '</section>' +
      '<div class="chips">' + state.d.categories.map(function (x) {
        return '<a class="chip' + (x.id === c.id ? ' on' : '') + '" href="category.html?cat=' + x.id + '">' + esc(x.title) + '</a>';
      }).join('') + '</div>' +
      (feat ? '<a class="feat" href="product.html?id=' + feat.id + '">' +
        '<div class="f-main">' +
          '<span class="f-tag">' + esc(feat.badge || 'مميز') + '</span>' +
          '<b>' + esc(feat.name) + '</b>' +
          '<p>' + esc(feat.desc) + '</p>' +
          '<div class="f-bot">' + priceHTML(feat.price) +
            '<span class="f-go">اعرض الصنف ' + I.arrow + '</span></div>' +
        '</div></a>' : '') +
      '<div class="sortbar"><span>' + toAr(list.length) + ' صنف</span><span>' +
        (showPrices() ? 'الأسعار بالجنيه المصري' : 'الأسعار على واتساب') + '</span></div>' +
      '<div class="grid">' + list.map(card).join('') +
        (list.length % 2 === 1
          ? '<a class="card card-wa" href="' + wa('مرحباً نور، عايز أسأل عن أصناف في قسم ' + c.title) + '" target="_blank" rel="noopener">' +
              '<div class="c-top"><span class="c-num">؟</span><span class="wa-ico">' + I.wa + '</span></div>' +
              '<h3>مش لاقي اللي بتدوره؟</h3>' +
              '<div class="meta">اسأل نور على واتساب عن أي صنف أو كمية.</div>' +
              '<div class="c-foot"><span class="wa-go">اسأل على واتساب ' + I.arrow + '</span></div>' +
            '</a>'
          : '') +
      '</div>' +
      '<div class="head"><h2>أقسام تانية</h2></div>' +
      '<div class="chips" style="border:0;padding-top:0">' + state.d.categories.filter(function (x) { return x.id !== c.id; }).map(function (x) {
        return '<a class="chip" href="category.html?cat=' + x.id + '">' + esc(x.title) + '</a>';
      }).join('') + '</div>';

    bindAdds($('#main'));
  }

  function pageProduct() {
    var id = new URLSearchParams(location.search).get('id');
    var p = byId(id) || state.d.products[0];
    var c = catById(p.cat);
    document.title = p.name + ' — NOOR';
    var rel = state.d.products.filter(function (x) { return x.cat === p.cat && x.id !== p.id; }).slice(0, 2);

    var idx = state.d.products.filter(function (x) { return x.cat === p.cat; })
      .map(function (x) { return x.id; }).indexOf(p.id) + 1;
    var heroHTML = (!p.placeholder && p.image)
      ? '<div class="pdp-hero"><img src="' + p.image + '" alt="' + esc(p.name) + '"></div>'
      : '';

    $('#main').innerHTML =
      '<section class="pdp">' +
        '<div class="crumb"><a href="index.html">الرئيسية</a><em>/</em>' +
          '<a href="category.html?cat=' + c.id + '">' + esc(c.title) + '</a></div>' +
        heroHTML +
        '<div class="pdp-kicker"><span class="k-num">' + toAr(pad(idx)) + '</span>' +
          '<span class="k-cat">' + esc(c.title) + '</span><i class="k-rule"></i>' +
          (p.badge ? '<span class="k-badge">' + esc(p.badge) + '</span>' : '') +
        '</div>' +
        '<h1>' + esc(p.name) + '</h1>' +
        '<p class="desc">' + esc(p.desc) + '</p>' +
        '<div class="facts">' +
          (p.weight ? '<div class="fact"><span>الوزن / الكمية</span><b>' + esc(p.weight) + '</b></div>' : '') +
          (p.serves ? '<div class="fact"><span>يكفي</span><b>' + esc(p.serves) + '</b></div>' : '') +
          '<div class="fact"><span>القسم</span><b>' + esc(c.title) + '</b></div>' +
          '<div class="fact"><span>التحضير</span><b>يوم الطلب</b></div>' +
        '</div>' +
        '<div class="p-price">' + (showPrices()
          ? '<span class="v">' + num(p.price) + '</span><span class="u">' + cur() + '</span>'
          : '<span class="ask">السعر يتحدد على واتساب</span>') + '</div>' +
        '<div class="actions">' +
          '<div class="qty"><button id="minus" aria-label="أقل">−</button>' +
            '<input id="qty" value="١" inputmode="numeric" aria-label="الكمية">' +
            '<button id="plus" aria-label="أكتر">+</button></div>' +
          '<button class="btn-gold" id="addBtn">أضف للسلة ' + I.cart + '</button>' +
        '</div>' +
        '<a class="btn-ghost btn-block" style="margin-top:9px" target="_blank" rel="noopener" href="' +
          wa('مرحباً نور، عايز أطلب: ' + p.name) + '">' + I.wa + ' اسأل عن الصنف على واتساب</a>' +
        '<div class="note-box"><b>قبل ما تطلب:</b> الأصناف بتتحضر يوم الطلب. للمناسبات والكميات الكبيرة ابعت الطلب قبلها بـ ٢٤ ساعة على الأقل، وهنأكدلك الميعاد على واتساب.</div>' +
      '</section>' +
      (rel.length ? '<div class="head"><h2>من نفس القسم</h2><a href="category.html?cat=' + c.id + '">شوف الكل</a></div>' +
        '<div class="grid">' + rel.map(card).join('') + '</div>' : '');

    var q = $('#qty');
    function readQty() {
      var v = parseInt(String(q.value).replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }), 10);
      return isNaN(v) || v < 1 ? 1 : Math.min(99, v);
    }
    function writeQty(v) { q.value = toAr(Math.min(99, Math.max(1, v))); }
    $('#plus').onclick = function () { writeQty(readQty() + 1); };
    $('#minus').onclick = function () { writeQty(readQty() - 1); };
    q.onchange = function () { writeQty(readQty()); };
    $('#addBtn').onclick = function () {
      addToCart(p.id, readQty());
      var btn = $('#addBtn');
      btn.classList.add('added');
      btn.textContent = 'اتضاف ✓';
      setTimeout(function () { btn.classList.remove('added'); btn.innerHTML = 'أضف للسلة ' + I.cart; }, 1100);
      toast('اتضاف للسلة — <a href="cart.html">اعرض السلة</a>');
    };
    bindAdds($('#main'));
  }

  function pageCart() {
    var list = items();
    if (!list.length) {
      $('#main').innerHTML = '<div class="empty"><h3>السلة فاضية</h3>' +
        '<p>اختار من أقسام نور وابدأ طلبك.</p>' +
        '<a class="btn-gold" href="index.html">اتفرج على الأقسام</a></div>';
      return;
    }
    $('#main').innerHTML =
      '<section class="page-head"><h1>السلة</h1>' +
        '<div class="count">' + (list.length === 1 ? 'صنف واحد' : toAr(list.length) + ' أصناف') + '</div></section>' +
      '<div class="lines">' + list.map(function (i, n) {
        return '<div class="line">' +
          '<span class="n">' + toAr(pad(n + 1)) + '</span>' +
          '<div class="body">' +
            '<h4>' + esc(i.p.name) + '</h4>' +
            '<div class="sub">' + esc([i.p.weight, i.p.serves].filter(Boolean).join(' · ')) + '</div>' +
            '<div class="qty" data-id="' + i.p.id + '">' +
              '<button data-step="-1" aria-label="أقل">−</button>' +
              '<input value="' + toAr(i.qty) + '" inputmode="numeric" aria-label="الكمية">' +
              '<button data-step="1" aria-label="أكتر">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="right">' + priceHTML(i.total) +
            '<button class="rm" data-rm="' + i.p.id + '">شيل</button></div>' +
        '</div>';
      }).join('') + '</div>' +
      '<div class="summary">' +
        '<h3>ملخص الطلب</h3>' +
        '<div class="srow"><span>عدد الأصناف</span><b>' + toAr(list.reduce(function (a, i) { return a + i.qty; }, 0)) + '</b></div>' +
        '<div class="srow"><span>التوصيل</span><b>بيتحدد حسب المنطقة</b></div>' +
        '<div class="srow total"><span>الإجمالي</span><span>' + (showPrices() ? moneyText(subtotal()) : 'على واتساب') + '</span></div>' +
        '<a class="btn-gold btn-block" href="checkout.html">كمّل الطلب ' + I.arrow + '</a>' +
        '<p class="tiny">الطلب بيتبعت رسالة على واتساب نور للتأكيد. الدفع كاش عند الاستلام أو تحويل إنستاباي / فودافون كاش.</p>' +
      '</div>';

    $$('#main [data-step]').forEach(function (b) {
      b.onclick = function () {
        var id = b.closest('.qty').dataset.id;
        setQty(id, (state.cart[id] || 0) + Number(b.dataset.step));
        pageCart();
      };
    });
    $$('#main .qty input').forEach(function (inp) {
      inp.onchange = function () {
        var id = inp.closest('.qty').dataset.id;
        var v = parseInt(String(inp.value).replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }), 10);
        setQty(id, isNaN(v) || v < 1 ? 1 : v);
        pageCart();
      };
    });
    $$('#main [data-rm]').forEach(function (b) {
      b.onclick = function () { setQty(b.dataset.rm, 0); pageCart(); };
    });
  }

  function pageCheckout() {
    var list = items();
    var m = state.d.meta;
    if (!list.length) {
      $('#main').innerHTML = '<div class="empty"><h3>السلة فاضية</h3>' +
        '<p>ضيف أصناف الأول وبعدين كمّل الطلب.</p>' +
        '<a class="btn-gold" href="index.html">اتفرج على الأقسام</a></div>';
      return;
    }
    var today = new Date();
    var iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

    $('#main').innerHTML =
      '<section class="page-head"><h1>إتمام الطلب</h1>' +
        '<div class="crumb"><a href="cart.html">السلة</a><em>/</em><span>بيانات التوصيل</span></div></section>' +

      '<div class="summary" style="margin-top:14px">' +
        '<h3>طلبك</h3>' +
        list.map(function (i) {
          return '<div class="srow"><span>' + toAr(i.qty) + ' × ' + esc(i.p.name) + '</span><b>' +
            (showPrices() ? moneyText(i.total) : '') + '</b></div>';
        }).join('') +
        '<div class="srow total"><span>الإجمالي</span><span>' + (showPrices() ? moneyText(subtotal()) : 'على واتساب') + '</span></div>' +
      '</div>' +

      '<form class="form" id="coForm" novalidate>' +
        '<div class="fgroup">' +
          '<h3>بيانات التوصيل</h3>' +
          '<div class="field"><label for="f-name">الاسم</label><input id="f-name" autocomplete="name" placeholder="اسمك الكامل"></div>' +
          '<div class="field"><label for="f-phone">الموبايل</label><input id="f-phone" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"></div>' +
          '<div class="two">' +
            '<div class="field"><label for="f-area">المنطقة</label><input id="f-area" list="areas" placeholder="اختار أو اكتب">' +
              '<datalist id="areas">' + m.areas.map(function (a) { return '<option value="' + esc(a) + '">'; }).join('') + '</datalist></div>' +
            '<div class="field"><label for="f-slot">الميعاد</label><select id="f-slot">' +
              m.slots.map(function (s) { return '<option>' + esc(s) + '</option>'; }).join('') + '</select></div>' +
          '</div>' +
          '<div class="field"><label for="f-addr">العنوان بالتفصيل</label>' +
            '<input id="f-addr" autocomplete="street-address" placeholder="شارع، رقم العمارة، الدور، علامة مميزة">' +
            '<div class="hint">العنوان الغلط بيأخر الطلب — اكتب علامة مميزة.</div></div>' +
          '<div class="field"><label for="f-date">يوم التوصيل</label><input id="f-date" type="date" min="' + iso + '" value="' + iso + '"></div>' +
          '<div class="field"><label for="f-notes">ملاحظات</label>' +
            '<textarea id="f-notes" placeholder="طلبات خاصة، حساسية، أو أي تفاصيل للمناسبة"></textarea></div>' +
        '</div>' +

        '<div class="fgroup">' +
          '<h3>طريقة الدفع</h3>' +
          '<div class="pays">' +
            '<label class="pay"><input type="radio" name="pay" value="cash" checked><span><b>كاش عند الاستلام</b><small>بتدفع للمندوب وقت التسليم.</small></span></label>' +
            '<label class="pay"><input type="radio" name="pay" value="instapay"><span><b>إنستاباي</b><small>تحويل على ' + esc(m.instapay) + ' — الطلب بيتأكد بعد التحويل.</small></span></label>' +
            '<label class="pay"><input type="radio" name="pay" value="vodafone"><span><b>فودافون كاش</b><small>تحويل على ' + esc(m.vodafoneCash) + ' — الطلب بيتأكد بعد التحويل.</small></span></label>' +
          '</div>' +
          '<div class="transfer" id="transferBox">' +
            '<h4>بيانات التحويل</h4>' +
            '<div class="trow"><span>إنستاباي</span><span>' + esc(m.instapay) + '</span></div>' +
            '<div class="trow"><span>فودافون كاش</span><span>' + esc(m.vodafoneCash) + '</span></div>' +
            '<div class="trow"><span>المبلغ</span><span>' + (showPrices() ? moneyText(subtotal()) : 'يتحدد على واتساب') + '</span></div>' +
            '<p>حوّل المبلغ، وبعدها ابعت الطلب على واتساب ومعاه صورة التحويل — هنأكد الطلب أول ما التحويل يوصل.</p>' +
            (m.transferPlaceholder ? '<p class="warn"><b>تنبيه:</b> بيانات التحويل دي مبدئية للمعاينة وبتتغير من الداش بورد قبل النشر.</p>' : '') +
          '</div>' +
        '</div>' +

        '<div class="err" id="formErr"></div>' +
        '<button class="btn-gold btn-block" type="submit" style="margin-bottom:26px">' + I.wa + ' اعمل الطلب وابعته على واتساب</button>' +
      '</form>';

    var form = $('#coForm');
    var box = $('#transferBox');
    function syncPay() {
      var v = form.querySelector('input[name=pay]:checked').value;
      box.classList.toggle('on', v !== 'cash');
    }
    $$('input[name=pay]', form).forEach(function (r) { r.onchange = syncPay; });
    syncPay();

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = {
        name: $('#f-name').value.trim(),
        phone: $('#f-phone').value.trim().replace(/\s|-/g, ''),
        area: $('#f-area').value.trim(),
        addr: $('#f-addr').value.trim(),
        date: $('#f-date').value,
        slot: $('#f-slot').value,
        notes: $('#f-notes').value.trim(),
        pay: form.querySelector('input[name=pay]:checked').value
      };
      var errs = [], bad = [];
      function bad1(sel, msg) { bad.push(sel); errs.push(msg); }
      if (v.name.length < 2) bad1('#f-name', 'اكتب الاسم');
      if (!/^01[0125][0-9]{8}$/.test(v.phone)) bad1('#f-phone', 'رقم الموبايل مش صحيح (01xxxxxxxxx)');
      if (!v.area) bad1('#f-area', 'اكتب المنطقة');
      if (v.addr.length < 6) bad1('#f-addr', 'اكتب العنوان بالتفصيل');
      if (!v.date) bad1('#f-date', 'اختار يوم التوصيل');
      $$('.invalid', form).forEach(function (el) { el.classList.remove('invalid'); });
      if (errs.length) {
        bad.forEach(function (sel) { var el = $(sel); if (el) el.classList.add('invalid'); });
        $('#formErr').textContent = errs.join(' · ');
        $('#formErr').scrollIntoView({ block: 'center', behavior: 'smooth' });
        var first = $(bad[0]); if (first) setTimeout(function () { first.focus({ preventScroll: true }); }, 320);
        return;
      }
      $('#formErr').textContent = '';
      var order = {
        v: v,
        lines: list.map(function (i) { return { id: i.p.id, name: i.p.name, weight: i.p.weight || '', qty: i.qty, total: i.total, price: i.p.price }; }),
        total: subtotal(),
        ref: 'NOOR-' + String(Date.now()).slice(-6),
        at: new Date().toISOString(),
        prices: showPrices()
      };
      try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch (err) { }
      location.href = 'order.html';
    });
  }

  function pageOrder() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(ORDER_KEY)); } catch (e) { }
    if (!o) {
      $('#main').innerHTML = '<div class="empty"><h3>مفيش طلب محفوظ</h3>' +
        '<p>ابدأ طلب جديد من الأقسام.</p><a class="btn-gold" href="index.html">اتفرج على الأقسام</a></div>';
      return;
    }
    var m = state.d.meta;
    var payLabel = { cash: 'كاش عند الاستلام', instapay: 'إنستاباي', vodafone: 'فودافون كاش' }[o.v.pay];
    var link = wa(buildMessage(o));
    var transferAcc = o.v.pay === 'instapay' ? m.instapay : m.vodafoneCash;

    $('#main').innerHTML =
      '<section class="done">' +
        '<div class="ok">' + I.check + '</div>' +
        '<h1>طلبك جاهز للإرسال</h1>' +
        '<p class="lead">افتح واتساب وابعت الرسالة الجاهزة لنور — الطلب بيتأكد أول ما نور يرد عليك.</p>' +
        '<div class="ref">رقم الطلب <b>' + esc(o.ref) + '</b></div>' +
        '<a class="btn-gold" id="waBtn" href="' + link + '" target="_blank" rel="noopener">' + I.wa + ' افتح واتساب وابعت الطلب</a>' +
        '<div class="card-box">' +
          '<h4>ملخص الطلب</h4>' +
          '<div class="trow"><span>الاسم</span><span>' + esc(o.v.name) + '</span></div>' +
          '<div class="trow"><span>الموبايل</span><span>' + esc(o.v.phone) + '</span></div>' +
          '<div class="trow"><span>العنوان</span><span>' + esc(o.v.addr) + ' — ' + esc(o.v.area) + '</span></div>' +
          '<div class="trow"><span>التوصيل</span><span>' + esc(fmtDate(o.v.date)) + ' · ' + esc(o.v.slot) + '</span></div>' +
          '<div class="trow"><span>الدفع</span><span>' + esc(payLabel) + '</span></div>' +
          '<div class="trow"><span>الإجمالي</span><span>' + (o.prices ? moneyText(o.total) : 'على واتساب') + '</span></div>' +
        '</div>' +
        (o.v.pay !== 'cash' ? '<div class="card-box"><h4>بيانات التحويل</h4>' +
          '<div class="trow"><span>' + (o.v.pay === 'instapay' ? 'إنستاباي' : 'فودافون كاش') + '</span><span>' + esc(transferAcc) + '</span></div>' +
          '<div class="trow"><span>المبلغ</span><span>' + (o.prices ? moneyText(o.total) : '—') + '</span></div>' +
          '<p class="tiny">حوّل المبلغ وابعت صورة التحويل على نفس محادثة واتساب — هنأكد الطلب أول ما يوصل.</p>' +
          (m.transferPlaceholder ? '<p class="warn"><b>تنبيه:</b> بيانات التحويل دي مبدئية للمعاينة.</p>' : '') +
        '</div>' : '<div class="card-box"><h4>الدفع</h4><p class="tiny" style="margin-top:0">كاش للمندوب وقت التسليم — جهّز المبلغ لو تقدر.</p></div>') +
        '<a class="back" href="index.html" id="newOrder">ابدأ طلب جديد</a>' +
      '</section>';

    function clearCart() { state.cart = {}; saveCart(); paintCart(); }
    $('#waBtn').addEventListener('click', clearCart);
    $('#newOrder').addEventListener('click', clearCart);
  }

  function buildMessage(o) {
    var m = state.d.meta;
    var payLabel = { cash: 'كاش عند الاستلام', instapay: 'إنستاباي', vodafone: 'فودافون كاش' }[o.v.pay];
    var L = [];
    L.push('*طلب جديد من موقع نور*');
    L.push('رقم الطلب: ' + o.ref);
    L.push('———————————');
    L.push('الاسم: ' + o.v.name);
    L.push('الموبايل: ' + o.v.phone);
    L.push('المنطقة: ' + o.v.area);
    L.push('العنوان: ' + o.v.addr);
    L.push('التوصيل: ' + fmtDate(o.v.date) + ' · ' + o.v.slot);
    L.push('الدفع: ' + payLabel);
    L.push('———————————');
    o.lines.forEach(function (i) {
      L.push('• ' + i.qty + ' × ' + i.name + (i.weight ? ' (' + i.weight + ')' : '') +
        (o.prices ? ' = ' + i.total + ' ' + m.currency : ''));
    });
    L.push('———————————');
    if (o.prices) L.push('الإجمالي: ' + o.total + ' ' + m.currency);
    if (o.v.notes) L.push('ملاحظات: ' + o.v.notes);
    return L.join('\n');
  }

  /* ---------------- boot ---------------- */
  fetch('data/products.json', { cache: 'no-store' })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      state.d = d;
      if (d.meta.showPrices === false) document.body.classList.add('prices-hidden');
      header(); footer();
      var page = document.body.dataset.page;
      if (page === 'home') pageHome();
      else if (page === 'category') pageCategory();
      else if (page === 'product') pageProduct();
      else if (page === 'cart') pageCart();
      else if (page === 'checkout') pageCheckout();
      else if (page === 'order') pageOrder();
      paintCart();
      document.body.classList.add('ready');
    })
    .catch(function (err) {
      var m = $('#main');
      if (m) m.innerHTML = '<div class="empty"><h3>تعذر تحميل بيانات المتجر</h3><p>حاول تحدّث الصفحة.</p></div>';
      console.error(err);
    });
})();
