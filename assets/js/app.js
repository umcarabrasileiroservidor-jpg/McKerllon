// Mc'Kerllon — funcionalidades da demonstração.
// Tudo roda no navegador e fica salvo em localStorage; nenhum dado sai daqui.
(() => {
  const D = window.MCK;
  if (!D) return;
  const money = (v) => D.currency.format(v);
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const product = (id) => D.products.find((p) => p.id === id);
  const storeById = (id) => D.stores.find((s) => s.id === id);

  const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    x: svg('<path d="M18 6 6 18M6 6l12 12"/>'),
    plus: svg('<path d="M12 5v14M5 12h14"/>'),
    minus: svg('<path d="M5 12h14"/>'),
    trash: svg('<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>'),
    bag: svg('<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'),
    arrow: svg('<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'),
    back: svg('<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>'),
    search: svg('<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'),
    ext: svg('<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>'),
    share: svg('<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>'),
    repeat: svg('<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>'),
    check: svg('<path d="M20 6 9 17l-5-5"/>'),
  };

  // ---------- Armazenamento ----------
  const KEYS = { cart: "mck:cart", orders: "mck:orders", profile: "mck:profile" };
  const load = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  // ---------- Toast ----------
  const toastHost = document.createElement("div");
  toastHost.className = "toasts";
  toastHost.setAttribute("aria-live", "polite");
  document.body.append(toastHost);
  function toast(message, action) {
    toastHost.replaceChildren();
    const el = document.createElement("div");
    el.className = "toast";
    el.innerHTML = `<span>${esc(message)}</span>`;
    if (action) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = action.label;
      b.addEventListener("click", () => { action.run(); el.remove(); });
      el.append(b);
    }
    toastHost.append(el);
    setTimeout(() => el.classList.add("is-leaving"), 3600);
    setTimeout(() => el.remove(), 4000);
  }

  // ---------- Horário das lojas ----------
  const hhmm = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  function storeStatus(s, now = new Date()) {
    if (s.h24) return { open: true, label: "Aberto 24 horas", hours: "Aberto 24 horas" };
    const m = now.getHours() * 60 + now.getMinutes();
    const open = s.close > s.open ? m >= s.open && m < s.close : m >= s.open || m < s.close;
    const hours = `${hhmm(s.open)} às ${hhmm(s.close)}`;
    if (open) {
      const left = (s.close - m + 1440) % 1440;
      return { open: true, soon: left <= 60, hours, label: left <= 60 ? `Fecha em ${left} min` : `Aberto · fecha às ${hhmm(s.close)}` };
    }
    return { open: false, hours, label: `Fechado · abre às ${hhmm(s.open)}` };
  }

  // ---------- Carrinho ----------
  let cart = load(KEYS.cart, []).filter((i) => product(i.id));
  const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
  const cartSubtotal = () => cart.reduce((n, i) => n + product(i.id).price * i.qty, 0);
  function setCart(next) {
    cart = next.filter((i) => i.qty > 0);
    save(KEYS.cart, cart);
    document.dispatchEvent(new CustomEvent("cart:change"));
  }
  function addToCart(id, qty = 1, silent = false) {
    const found = cart.find((i) => i.id === id);
    setCart(found ? cart.map((i) => (i.id === id ? { ...i, qty: Math.min(i.qty + qty, 20) } : i)) : [...cart, { id, qty }]);
    if (!silent && !drawer.classList.contains("is-open")) toast(`${product(id).name} no carrinho.`, { label: "Ver carrinho", run: () => openDrawer() });
  }
  const setQty = (id, qty) => setCart(cart.map((i) => (i.id === id ? { ...i, qty: Math.max(0, Math.min(qty, 20)) } : i)));

  // Contador no cabeçalho
  function renderBadge() {
    $$(".cart-count").forEach((el) => {
      const n = cartCount();
      el.textContent = n;
      el.hidden = n === 0;
      el.classList.remove("is-bump");
      void el.offsetWidth;
      if (n) el.classList.add("is-bump");
    });
    $$("[data-cart-open]").forEach((b) => b.setAttribute("aria-label", `Abrir carrinho, ${cartCount()} ${cartCount() === 1 ? "item" : "itens"}`));
  }

  // ---------- Gaveta do carrinho ----------
  const drawer = document.createElement("div");
  drawer.className = "drawer";
  drawer.innerHTML = `
    <div class="drawer__scrim" data-close></div>
    <aside class="drawer__panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title" tabindex="-1">
      <header class="drawer__head">
        <button class="icon-btn drawer__back" type="button" aria-label="Voltar ao carrinho" hidden>${ICON.back}</button>
        <h2 id="drawer-title">Seu pedido</h2>
        <button class="icon-btn" type="button" aria-label="Fechar carrinho" data-close>${ICON.x}</button>
      </header>
      <div class="drawer__body"></div>
      <footer class="drawer__foot"></footer>
    </aside>`;
  document.body.append(drawer);
  const panel = $(".drawer__panel", drawer);
  const body = $(".drawer__body", drawer);
  const foot = $(".drawer__foot", drawer);
  const back = $(".drawer__back", drawer);
  let view = "cart";
  let lastFocus = null;

  function openDrawer(v = "cart") {
    lastFocus = document.activeElement;
    view = v;
    renderDrawer();
    drawer.classList.add("is-open");
    document.body.classList.add("drawer-open");
    setTimeout(() => panel.focus(), 50);
  }
  function closeDrawer() {
    drawer.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    lastFocus?.focus?.();
  }
  drawer.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeDrawer(); });
  back.addEventListener("click", () => { view = "cart"; renderDrawer(); });
  document.addEventListener("keydown", (e) => {
    if (!drawer.classList.contains("is-open")) return;
    if (e.key === "Escape") closeDrawer();
    if (e.key === "Tab") {
      const f = $$("button:not([disabled]):not([hidden]), a[href], input, select, textarea", panel).filter((el) => el.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-cart-open]")) openDrawer();
    const add = e.target.closest("[data-add]");
    if (add) addToCart(add.dataset.add);
  });

  function totalsHTML() {
    const sub = cartSubtotal();
    return `<dl class="totals">
      <div><dt>Subtotal</dt><dd>${money(sub)}</dd></div>
      <div><dt>Entrega</dt><dd>${money(D.deliveryFee)}</dd></div>
      <div class="totals__sum"><dt>Total</dt><dd>${money(sub + D.deliveryFee)}</dd></div>
    </dl>`;
  }

  function renderDrawer() {
    back.hidden = view !== "checkout";
    $("#drawer-title").textContent = view === "checkout" ? "Entrega e pagamento" : "Seu pedido";

    if (!cart.length) {
      body.innerHTML = `<div class="empty">
        ${ICON.bag}
        <h3>Carrinho vazio</h3>
        <p>Escolha um lanche no cardápio e ele aparece aqui.</p>
        <a class="btn btn--gold" href="Cardapio.html">Ver o cardápio ${ICON.arrow}</a>
      </div>`;
      foot.innerHTML = `<a class="link-arrow" href="pedidos.html">Meus pedidos ${ICON.arrow}</a>`;
      return;
    }

    if (view === "cart") {
      body.innerHTML = `<ul class="cart-list">${cart.map((i) => {
        const p = product(i.id);
        return `<li class="cart-item">
          <img src="${p.img}" alt="" width="72" height="56">
          <div class="cart-item__info">
            <strong>${esc(p.name)}</strong>
            <span>${money(p.price * i.qty)}</span>
          </div>
          <div class="stepper" role="group" aria-label="Quantidade de ${esc(p.name)}">
            <button type="button" data-dec="${p.id}" aria-label="${i.qty === 1 ? "Remover" : "Diminuir"} ${esc(p.name)}">${i.qty === 1 ? ICON.trash : ICON.minus}</button>
            <output aria-live="polite">${i.qty}</output>
            <button type="button" data-inc="${p.id}" aria-label="Aumentar ${esc(p.name)}" ${i.qty >= 20 ? "disabled" : ""}>${ICON.plus}</button>
          </div>
        </li>`;
      }).join("")}</ul>`;
      foot.innerHTML = `${totalsHTML()}
        <button class="btn btn--gold btn--block" type="button" data-checkout>Continuar ${ICON.arrow}</button>`;
      return;
    }

    // Checkout
    const p = load(KEYS.profile, {});
    const storeOptions = D.stores.map((s) => {
      const st = storeStatus(s);
      return `<option value="${s.id}" ${!st.open ? "disabled" : ""} ${p.restaurante === s.id && st.open ? "selected" : ""}>${s.name} · ${st.open ? st.label.toLowerCase() : "fechado agora"}</option>`;
    }).join("");
    body.innerHTML = `<form id="checkout" class="checkout" novalidate>
      ${p.nome ? `<p class="note">Dados preenchidos a partir do seu cadastro.</p>` : `<p class="note">Dica: <a href="formulario.html">cadastre-se</a> para não digitar tudo de novo.</p>`}
      <div class="field">
        <label for="co-nome">Nome</label>
        <input class="input" id="co-nome" name="nome" autocomplete="name" required value="${esc(p.nome)}">
        <span class="error-msg" id="co-nome-erro"></span>
      </div>
      <div class="field">
        <label for="co-endereco">Endereço de entrega</label>
        <textarea class="input" id="co-endereco" name="endereco" autocomplete="street-address" required placeholder="Rua, número, bairro e um ponto de referência">${esc(p.endereco)}</textarea>
        <span class="error-msg" id="co-endereco-erro"></span>
      </div>
      <div class="field">
        <label for="co-loja">Restaurante</label>
        <select class="input" id="co-loja" name="loja" required>
          <option value="">Escolha um restaurante aberto</option>
          ${storeOptions}
        </select>
        <span class="error-msg" id="co-loja-erro"></span>
      </div>
      <fieldset class="field">
        <legend>Pagamento na entrega</legend>
        <div class="pay">
          ${["Pix", "Cartão", "Dinheiro"].map((m, idx) => `<label class="pay__opt"><input type="radio" name="pagamento" value="${m}" ${idx === 0 ? "checked" : ""}><span>${m}</span></label>`).join("")}
        </div>
      </fieldset>
    </form>`;
    foot.innerHTML = `${totalsHTML()}
      <button class="btn btn--gold btn--block" type="submit" form="checkout"><span>Confirmar pedido · ${money(cartSubtotal() + D.deliveryFee)}</span></button>`;

    $("#checkout").addEventListener("submit", placeOrder);
  }

  body.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]");
    const dec = e.target.closest("[data-dec]");
    if (inc) { const i = cart.find((x) => x.id === inc.dataset.inc); setQty(i.id, i.qty + 1); focusAfter(`[data-inc="${i.id}"]`); }
    if (dec) {
      const i = cart.find((x) => x.id === dec.dataset.dec);
      setQty(i.id, i.qty - 1);
      if (i.qty === 1) toast(`${product(i.id).name} removido.`, { label: "Desfazer", run: () => addToCart(i.id, 1, true) });
      focusAfter(`[data-dec="${i.id}"]`);
    }
  });
  foot.addEventListener("click", (e) => { if (e.target.closest("[data-checkout]")) { view = "checkout"; renderDrawer(); $("#co-nome")?.focus(); } });
  const focusAfter = (sel) => requestAnimationFrame(() => ($(sel, body) || panel).focus());

  document.addEventListener("cart:change", () => {
    renderBadge();
    if (drawer.classList.contains("is-open") && view === "cart") renderDrawer();
    if (!cart.length && view === "checkout") { view = "cart"; renderDrawer(); }
  });

  // ---------- Pedido ----------
  function placeOrder(e) {
    e.preventDefault();
    const f = e.target;
    let first = null;
    [["nome", "Diga seu nome."], ["endereco", "Precisamos do endereço para entregar."], ["loja", "Escolha um restaurante aberto."]].forEach(([n, msg]) => {
      const el = f.elements[n];
      const bad = !el.value.trim();
      el.setAttribute("aria-invalid", bad);
      $(`#co-${n}-erro`).textContent = bad ? msg : "";
      if (bad && !first) first = el;
    });
    if (first) { first.focus(); return; }

    const btn = $("button[type=submit]", foot);
    btn.disabled = true;
    btn.querySelector("span").textContent = "Enviando pedido…";

    const items = cart.map((i) => ({ id: i.id, name: product(i.id).name, price: product(i.id).price, qty: i.qty }));
    const subtotal = cartSubtotal();
    const order = {
      id: `MK${Math.floor(1000 + Math.random() * 9000)}`,
      createdAt: Date.now(),
      name: f.elements.nome.value.trim(),
      address: f.elements.endereco.value.trim(),
      store: f.elements.loja.value,
      payment: f.elements.pagamento.value,
      items, subtotal, fee: D.deliveryFee, total: subtotal + D.deliveryFee,
    };
    setTimeout(() => {
      save(KEYS.orders, [order, ...load(KEYS.orders, [])].slice(0, 30));
      setCart([]);
      location.href = `pedidos.html#${order.id}`;
    }, 800);
  }

  function orderStep(order, now = Date.now()) {
    const secs = (now - order.createdAt) / 1000;
    let idx = 0;
    D.orderSteps.forEach((s, i) => { if (secs >= s.at) idx = i; });
    return idx;
  }

  function whatsappText(o) {
    const lines = [
      `*Pedido ${o.id} · Mc'Kerllon (demo)*`,
      ...o.items.map((i) => `${i.qty}x ${i.name} — ${money(i.price * i.qty)}`),
      `Entrega: ${money(o.fee)}`,
      `*Total: ${money(o.total)}*`,
      `Pagamento: ${o.payment}`,
      `Restaurante: ${storeById(o.store)?.name}`,
      `Endereço: ${o.address}`,
    ];
    return `https://wa.me/?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  // ---------- Página: Meus pedidos ----------
  const ordersRoot = $("#orders-app");
  if (ordersRoot) {
    const fmtDate = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
    const render = () => {
      const orders = load(KEYS.orders, []);
      if (!orders.length) {
        ordersRoot.innerHTML = `<div class="empty empty--page">
          ${ICON.bag}
          <h3>Nenhum pedido ainda</h3>
          <p>Quando você fizer um pedido, ele aparece aqui com o andamento da entrega.</p>
          <a class="btn btn--gold" href="Cardapio.html">Fazer meu primeiro pedido ${ICON.arrow}</a>
        </div>`;
        return;
      }
      const highlight = location.hash.slice(1);
      ordersRoot.innerHTML = orders.map((o) => {
        const step = orderStep(o);
        const done = step === D.orderSteps.length - 1;
        return `<article class="order ${o.id === highlight ? "is-new" : ""}" id="${esc(o.id)}">
          <header class="order__head">
            <div>
              <h2>Pedido ${esc(o.id)}</h2>
              <span>${fmtDate.format(o.createdAt)} · ${esc(storeById(o.store)?.name ?? "")} · ${esc(o.payment)}</span>
            </div>
            <span class="badge ${done ? "is-open" : "is-live"}">${D.orderSteps[step].label}</span>
          </header>
          <ol class="steps" aria-label="Andamento do pedido">
            ${D.orderSteps.map((s, i) => `<li class="${i < step ? "is-done" : i === step ? "is-current" : ""}" ${i === step ? 'aria-current="step"' : ""}><span>${ICON.check}</span>${s.label}</li>`).join("")}
          </ol>
          <ul class="order__items">
            ${o.items.map((i) => `<li><span>${i.qty}× ${esc(i.name)}</span><span>${money(i.price * i.qty)}</span></li>`).join("")}
            <li class="order__total"><span>Total com entrega</span><span>${money(o.total)}</span></li>
          </ul>
          <div class="order__actions">
            <button class="btn btn--gold" type="button" data-reorder="${esc(o.id)}">${ICON.repeat} Pedir de novo</button>
            <a class="btn btn--ghost" href="${whatsappText(o)}" target="_blank" rel="noopener">${ICON.share} Compartilhar no WhatsApp</a>
          </div>
        </article>`;
      }).join("");
    };
    render();
    if (location.hash) {
      toast("Pedido confirmado! Acompanhe a entrega aqui.");
      requestAnimationFrame(() => $(location.hash)?.scrollIntoView({ block: "start" }));
    }
    // Atualiza o andamento enquanto houver pedido em curso
    setInterval(() => {
      const active = load(KEYS.orders, []).some((o) => orderStep(o) < D.orderSteps.length - 1);
      if (active) render();
    }, 5000);
    ordersRoot.addEventListener("click", (e) => {
      const b = e.target.closest("[data-reorder]");
      if (!b) return;
      const o = load(KEYS.orders, []).find((x) => x.id === b.dataset.reorder);
      o.items.forEach((i) => product(i.id) && addToCart(i.id, i.qty, true));
      openDrawer();
    });
  }

  // ---------- Página: Cardápio ----------
  const menuRoot = $("#menu-app");
  if (menuRoot) {
    const params = new URLSearchParams(location.search);
    let cat = params.get("cat") || "todos";
    let q = "";
    const controls = $("#menu-controls");
    controls.innerHTML = `
      <div class="search">
        ${ICON.search}
        <label class="visually-hidden" for="menu-search">Buscar no cardápio</label>
        <input class="input" id="menu-search" type="search" placeholder="Buscar: cheddar, chocolate, gelado…" autocomplete="off">
      </div>
      <div class="chips" role="group" aria-label="Filtrar por categoria">
        ${[{ id: "todos", label: "Tudo" }, ...D.categories].map((c) => `<button type="button" class="chip" data-cat="${c.id}" aria-pressed="${c.id === cat}">${c.label}</button>`).join("")}
      </div>`;

    const card = (p) => {
      const inCart = cart.find((i) => i.id === p.id)?.qty ?? 0;
      return `<article class="dish">
        <div class="dish__plate"><img src="${p.img}" alt="${esc(p.name)}" loading="lazy"></div>
        <div class="dish__body">
          <div class="dish__title"><h3>${esc(p.name)}</h3><span class="price">${money(p.price)}</span></div>
          <p>${esc(p.desc)}</p>
          <div class="dish__tags">${p.tags.map((t) => `<span>${t}</span>`).join("")}</div>
          <div class="dish__actions">
            <button class="btn btn--gold" type="button" data-add="${p.id}">${ICON.plus} Adicionar${inCart ? ` <span class="pill">${inCart}</span>` : ""}</button>
            <a class="link-arrow" href="${p.url}" target="_blank" rel="noopener">Site oficial ${ICON.ext}<span class="visually-hidden"> (abre em nova aba)</span></a>
          </div>
        </div>
      </article>`;
    };

    const render = () => {
      const words = norm(q).split(/\s+/).filter(Boolean);
      const match = (p) => words.every((w) => norm(`${p.name} ${p.desc} ${p.tags.join(" ")}`).includes(w));
      const cats = D.categories.filter((c) => cat === "todos" || c.id === cat);
      let total = 0;
      const html = cats.map((c) => {
        const items = D.products.filter((p) => p.cat === c.id && match(p));
        total += items.length;
        if (!items.length) return "";
        return `<section class="menu-section" id="${c.id}" aria-labelledby="h-${c.id}">
          <div class="section-head"><h2 id="h-${c.id}">${c.label}</h2><span class="count">${items.length} ${items.length === 1 ? "item" : "itens"}</span></div>
          <div class="menu-grid">${items.map(card).join("")}</div>
        </section>`;
      }).join("");
      menuRoot.innerHTML = total ? html : `<div class="empty empty--page">
        ${ICON.search}
        <h3>Nada encontrado para “${esc(q)}”</h3>
        <p>Tente outra palavra, como “bovino” ou “chocolate”.</p>
        <button class="btn btn--ghost" type="button" data-clear>Limpar busca</button>
      </div>`;
    };

    $("#menu-search").addEventListener("input", (e) => { q = e.target.value; render(); });
    controls.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-cat]");
      if (!chip) return;
      cat = chip.dataset.cat;
      $$(".chip", controls).forEach((c) => c.setAttribute("aria-pressed", c === chip));
      history.replaceState(null, "", cat === "todos" ? location.pathname : `?cat=${cat}`);
      render();
    });
    menuRoot.addEventListener("click", (e) => {
      if (e.target.closest("[data-clear]")) { q = ""; $("#menu-search").value = ""; render(); $("#menu-search").focus(); }
    });
    document.addEventListener("cart:change", () => {
      const focused = document.activeElement?.dataset?.add;
      render();
      if (focused) $(`[data-add="${focused}"]`, menuRoot)?.focus();
    });
    render();
  }

  // ---------- Página: Restaurantes ----------
  function paintStatus() {
    $$("[data-store]").forEach((el) => {
      const s = storeById(el.dataset.store);
      const st = storeStatus(s);
      $$("[data-status]", el).forEach((b) => {
        b.textContent = st.label;
        b.classList.toggle("is-open", st.open && !st.soon);
        b.classList.toggle("is-soon", !!st.soon);
        b.classList.toggle("is-closed", !st.open);
      });
      $$("[data-hours]", el).forEach((h) => { h.textContent = st.hours; });
    });
  }
  paintStatus();
  setInterval(paintStatus, 60000);

  const nearBtn = $("[data-nearest]");
  if (nearBtn) {
    const km = (a, b) => {
      const r = (x) => (x * Math.PI) / 180;
      const dLat = r(b.lat - a.lat), dLng = r(b.lng - a.lng);
      const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
      return 6371 * 2 * Math.asin(Math.sqrt(h));
    };
    nearBtn.addEventListener("click", () => {
      if (!("geolocation" in navigator)) { toast("Seu navegador não informa a localização."); return; }
      const label = nearBtn.querySelector("span");
      const original = label.textContent;
      nearBtn.disabled = true;
      label.textContent = "Localizando…";
      navigator.geolocation.getCurrentPosition((pos) => {
        const me = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        const list = $(".stores");
        const ranked = $$("[data-store]", list)
          .map((el) => ({ el, d: km(me, storeById(el.dataset.store)) }))
          .sort((a, b) => a.d - b.d);
        ranked.forEach(({ el, d }, i) => {
          const tag = $("[data-distance]", el);
          tag.hidden = false;
          tag.textContent = `${i === 0 ? "Mais perto de você · " : ""}${d.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
          tag.classList.toggle("is-best", i === 0);
          list.append(el);
        });
        nearBtn.disabled = false;
        label.textContent = "Ordenado por distância";
        ranked[0].el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, () => {
        nearBtn.disabled = false;
        label.textContent = original;
        toast("Não deu para usar sua localização. Libere o acesso no navegador e tente de novo.");
      }, { timeout: 10000 });
    });
  }

  // ---------- Página: Cadastro ----------
  const form = $("#cadastro");
  if (form) {
    const card = form.closest(".form-card");
    const profile = load(KEYS.profile, null);
    if (profile) {
      ["nome", "email", "data_nascimento", "endereco", "lanche"].forEach((k) => { if (profile[k] != null && form.elements[k]) form.elements[k].value = profile[k]; });
      const radio = form.querySelector(`input[name=restaurante][value="${profile.restaurante}"]`);
      if (radio) radio.checked = true;
      $(".form-status", card).hidden = false;
      $(".form-status strong", card).textContent = profile.nome.split(/\s+/)[0];
      $("button[type=submit] span", form).textContent = "Salvar alterações";
    }

    const showError = (field, message) => {
      const el = form.querySelector(`#${field.id}-erro`) || form.querySelector(`#${field.name}-erro`);
      if (field.type !== "radio") field.setAttribute("aria-invalid", message ? "true" : "false");
      if (el) el.textContent = message;
    };
    const messageFor = (field) => {
      if (field.validity.valueMissing) return field.type === "radio" ? "Escolha um restaurante." : "Preencha este campo.";
      if (field.validity.typeMismatch && field.type === "email") return "Digite um e-mail válido, como nome@email.com.";
      return "";
    };
    form.querySelectorAll("input, select, textarea").forEach((field) => {
      field.addEventListener("blur", () => field.type !== "radio" && showError(field, messageFor(field)));
      field.addEventListener("input", () => field.getAttribute("aria-invalid") === "true" && showError(field, messageFor(field)));
      field.addEventListener("change", () => field.type === "radio" && showError(field, ""));
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let first = null;
      form.querySelectorAll("input, select, textarea").forEach((field) => {
        const msg = messageFor(field);
        showError(field, msg);
        if (msg && !first) first = field;
      });
      if (first) { first.focus(); return; }

      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.querySelector("span").textContent = "Salvando…";
      const data = Object.fromEntries(new FormData(form));
      save(KEYS.profile, data);
      setTimeout(() => {
        const name = data.nome.trim().split(/\s+/)[0];
        $(".success h2", card).textContent = `Tudo certo, ${name}!`;
        const fav = product(data.lanche);
        const favBtn = $("[data-fav]", card);
        if (fav) {
          favBtn.hidden = false;
          favBtn.dataset.add = fav.id;
          favBtn.querySelector("span").textContent = `Adicionar ${fav.name} ao carrinho`;
        }
        card.classList.add("is-sent");
        $(".success", card).focus();
      }, 600);
    });
  }

  // ---------- Saudação e reset da demo ----------
  const prof = load(KEYS.profile, null);
  $$("[data-greet]").forEach((el) => {
    if (!prof?.nome) return;
    el.hidden = false;
    el.textContent = `Olá, ${prof.nome.split(/\s+/)[0]}`;
  });

  $$("[data-reset-demo]").forEach((b) => b.addEventListener("click", () => {
    if (!confirm("Apagar carrinho, pedidos e cadastro salvos neste navegador?")) return;
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    location.reload();
  }));

  renderBadge();
  window.MCKApp = { addToCart, openDrawer, storeStatus };
})();
