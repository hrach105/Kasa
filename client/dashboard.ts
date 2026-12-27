import { demoRequest } from "../lib/cloud";
export async function mount() {
  const glyphs = {
    tech: "M6 2h12v20H6zM11 19h2",
    travel: "M2 11l20-9-9 20-2-9zM11 13L22 2",
    home: "M3 10l9-8 9 8v11H3zM9 21v-8h6v8",
    car: "M3 17v-6l3-7h12l3 7v6H3zM3 11h18M6 14h2m8 0h2M5 17v3m14-3v3",
    gift: "M3 7h18v5H3zM5 12v9h14v-9M12 7v14M12 7C1 7 8-4 12 7C16-4 23 7 12 7",
    other: "M12 3v18M3 12h18",
    dashboard: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
    boxes: "M2 6h18v14H2zM2 6l15-4v4M21 11h-6v4h6z",
    history: "M3 7h18l-5-5M21 17H3l5 5",
    market: "M3 9l2-6h14l2 6H3zM5 9v12h14V9M10 21v-7h4v7",
    settings: "M12 3a9 9 0 1 0 .01 0M12 9a3 3 0 1 0 .01 0",
  };
  const glyph = (k) =>
    '<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="' +
    glyphs[k] +
    '"/></svg>';
  const $ = (s) => document.querySelector(s);
  const content = $("#content"),
    dialog = $("#dialog");
  const categories = {
    tech: { name: "Տեխնիկա", icon: "▣" },
    travel: { name: "Ճանապարհորդություն", icon: "✈" },
    home: { name: "Տուն", icon: "⌂" },
    car: { name: "Մեքենա", icon: "◆" },
    gift: { name: "Նվեր", icon: "🎁" },
    other: { name: "Այլ նպատակ", icon: "◎" },
  };
  const pages = {
    dashboard: ["◉", "Գլխավոր"],
    boxes: ["▤", "Խնայատուփեր"],
    history: ["⇄", "Գործարքներ"],
    market: ["▧", "Ապրանքներ"],
    settings: ["⚙", "Կարգավորումներ"],
  };
  const names = {
    active: "Ակտիվ",
    ready: "Հասանելի է",
    expired: "Ժամկետն անցել է",
    closed: "Փակված",
  };
  const typeNames = {
    deposit: "Լիցքավորում",
    withdrawal: "Դուրսբերում",
    early_close: "Վաղաժամկետ փակում",
  };
  const money = (n) => Number(n).toLocaleString("en-US") + " ֏";
  const months = "հնվ փտվ մրտ ապր մյս հնս հլս օգս սեպ հոկ նոյ դեկ".split(" ");
  function shortDate(d) {
    const [, m, n] = d.split("-");
    return Number(n) + " " + months[Number(m) - 1];
  }
  const formatDate = (d) => shortDate(d) + " " + d.slice(0, 4);
  const termText = (n) => (n === 12 ? "1 տարի" : n + " ամիս");
  const freqText = (f) => (f === "weekly" ? "Շաբաթական" : "Օրական");
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const day = (d, n) => {
    const x = new Date(d + "T00:00:00Z");
    x.setUTCDate(x.getUTCDate() + n);
    return x.toISOString().slice(0, 10);
  };
  const month = (d, n) => {
    const x = new Date(d + "T00:00:00Z");
    let k = x.getUTCDate();
    x.setUTCDate(1);
    x.setUTCMonth(x.getUTCMonth() + n);
    x.setUTCDate(
      Math.min(
        k,
        new Date(
          Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + 1, 0),
        ).getUTCDate(),
      ),
    );
    return x.toISOString().slice(0, 10);
  };
  let state = null,
    page = "dashboard",
    boxFilter = "all",
    historyFilter = "all";
  let toastTimer;
  async function request(path: string, body?: unknown) {
    const options =
      body === undefined
        ? {}
        : {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          };
    const res = await demoRequest(path, options);
    if (res.status === 401) location.replace("/login");
    const data = await res.json();
    if (!res.ok) throw Error(data.error || "Գործողությունը չկատարվեց։");
    return data;
  }
  let timer;
  async function refresh() {
    state = await request("/api/state");
    render();
    clearTimeout(timer);
    const next = Math.min(
      ...state.boxes.filter((b) => b.pending).map((b) => b.release_at),
    );
    if (Number.isFinite(next))
      timer = setTimeout(
        () => refresh().catch(() => toast("Թարմացրու էջը։", true)),
        Math.max(500, next - Date.now() + 100),
      );
  }
  function toast(message, err = false) {
    const el = $("#toast");
    el.textContent = message;
    el.className = "show" + (err ? " error-toast" : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.className = ""), 3500);
  }
  function go(next) {
    location.hash = next;
    $("#sidebar").classList.remove("open");
  }
  function route() {
    $("#sidebar").classList.remove("open");
    const next = location.hash.slice(1);
    window.scrollTo(0, 0);
    page = Object.hasOwn(pages, next) ? next : "dashboard";
    render();
  }
  function heading(title, sub, action = "") {
    return (
      '<div class="heading"><div><h1>' +
      title +
      "</h1><p>" +
      sub +
      "</p></div>" +
      action +
      "</div>"
    );
  }
  const newBtn =
    '<button class="btn primary" data-action="create">＋ Նոր խնայատուփ</button>';
  function cat(b) {
    const c = categories[b.category] || categories.other;
    return (
      '<span class="category-icon cat-' +
      esc(b.category) +
      '" aria-label="' +
      c.name +
      '">' +
      glyph(b.category) +
      "</span>"
    );
  }
  let catalog = [];
  const modes = {
    free: ["Ազատ", "Գումարը կարող ես հանել ցանկացած պահի։"],
    flex: [
      "Ճկուն",
      "Հայտից 48 ժամ անց կարող ես օգտագործել գումարը։ Մինչ այդ լիցքավորումը դադարում է։ Հայտը կարող ես չեղարկել։",
    ],
    fixed: [
      "Ժամկետային",
      "Գումարը կարող ես օգտագործել միայն ժամկետի ավարտից հետո։",
    ],
  };
  function access(b) {
    if (b.closed_at) return "Փակվել է " + formatDate(b.closed_at);
    if (b.pending)
      return (
        "Հասանելի կլինի " +
        new Date(b.release_at).toLocaleString("hy-AM", {
          dateStyle: "short",
          timeStyle: "medium",
        })
      );
    if (b.available) return "Հասանելի է հիմա";
    if (b.mode === "flex") return "Հայտից 48 ժամ անց";
    return "Հասանելի է " + formatDate(b.unlock_date) + "-ից";
  }
  function requestButton(b) {
    if (b.mode !== "flex" || !b.balance || b.closed_at) return "";
    return `<button class="btn secondary full mode-action" data-action="${b.release_at ? "cancel-request" : "request"}" data-id="${b.id}">${b.release_at ? "Չեղարկել հայտը" : "Ներկայացնել դուրսբերման հայտ"}</button>`;
  }
  function boxCard(b) {
    const phone = catalog.find((p) => p.sku === b.sku);
    const visual = phone
      ? `<div class="product-preview" style="--tone:${phone.color}" aria-hidden="true"><div class="photo"><div class="back"><i></i><i></i><i></i></div><div class="front"></div></div></div>`
      : "";

    const closed = b.status === "closed";
    const canAdd = b.status === "active" && !b.release_at && b.remaining > 0;
    const shop = b.sku && b.available && !b.remaining;
    const action = shop
      ? "buy"
      : canAdd
        ? "deposit"
        : b.available
          ? "withdraw"
          : "details";
    const label = shop
      ? "Գնել Mobi-ում"
      : canAdd
        ? "＋ Ավելացնել"
        : b.available
          ? b.balance
            ? "Հանել գումարը"
            : "Փակել"
          : "Մանրամասներ";
    const hint =
      b.closed_reason === "purchase"
        ? "Գնված է Mobi-ում"
        : closed
          ? "Ընդամենը կուտակել ես"
          : b.pending
            ? "Հայտի գումար"
            : canAdd
              ? freqText(b.frequency) + " մոտ"
              : b.available
                ? "Կարող ես հանել"
                : b.remaining
                  ? "Մնացորդ"
                  : "Նպատակին հասել ես";
    const value = closed
      ? money(b.saved)
      : canAdd
        ? money(b.suggested)
        : b.pending || b.available
          ? money(b.balance)
          : b.remaining
            ? money(b.balance)
            : "✓";
    return `<article class="saving-card">
    ${visual}<div class="card-top">${phone ? '<span class="merchant">mobi<i>.</i></span>' : cat(b)}<span class="status ${b.status}">${b.pending ? "Սպասման մեջ" : b.available && b.balance ? names.ready : b.mode === "flex" ? (closed ? names.closed : names.active) : names[b.status]}</span></div>
    <h3>${esc(b.name)}</h3>${b.sku ? '<a class="link-btn" href="/products/' + esc(b.sku) + '">Դիտել ապրանքը ↗</a>' : ""}
    <div class="term">${b.mode ? modes[b.mode][0] + " · " : ""}${access(b)}${weekly(b) ? "<br>Ամեն " + weekdays[weekday(b.start_date)] : ""}</div>
    <div class="amount-row"><b>${money(b.saved)}</b><span>/ ${money(b.target)}</span></div>
    <div class="progress"><div style="width:${b.progress}%"></div></div>
    <div class="progress-info"><span>${b.progress}%</span><span>${closed ? "Կուտակված" : b.remaining ? "Մնում է " + money(b.remaining) : "Հավաքված է"}</span></div>
    <div class="plan"><span>${hint}</span><strong>${value}</strong></div>
    <div class="card-actions"><button class="btn ${b.available ? "primary" : "subtle"}" data-action="${action}" data-id="${b.id}">${label}</button>
    ${action === "details" ? "" : `<button class="btn secondary details" data-action="details" data-id="${b.id}" aria-label="Մանրամասներ">···</button>`}</div>${canAdd && b.mode === "free" && b.balance ? `<button class="btn secondary full mode-action" data-action="withdraw" data-id="${b.id}">Հանել գումարը</button>` : ""}${requestButton(b)}</article>`;
  }
  function tx(t) {
    const out = t.type !== "deposit";
    return (
      '<div class="transaction"><span class="tx-icon ' +
      (out ? "out" : "") +
      '">' +
      (out ? "↗" : "↙") +
      '</span><div class="tx-info"><b>' +
      esc(t.name) +
      "</b><small>" +
      (t.type === "withdrawal" && t.closed_reason === "purchase"
        ? "Գնում · Mobi"
        : typeNames[t.type]) +
      " · " +
      formatDate(t.date) +
      '</small></div><span class="tx-amount ' +
      (out ? "out" : "") +
      '">' +
      (out ? "−" : "+") +
      money(t.amount) +
      "</span></div>"
    );
  }
  const empty = (text) => '<div class="empty">' + text + "</div>";
  function chart() {
    const weeks = Array.from({ length: 7 }, (_, i) => {
      const end = day(state.today, -(6 - i) * 7),
        start = day(end, -6);
      return {
        label: shortDate(end),
        total: state.transactions
          .filter(
            (t) => t.type === "deposit" && t.date >= start && t.date <= end,
          )
          .reduce((s, t) => s + t.amount, 0),
      };
    });
    const max = Math.max(1, ...weeks.map((w) => w.total));
    return (
      '<div class="chart">' +
      weeks
        .map(
          (w) =>
            '<div class="chart-col"><div class="chart-bar" style="height:' +
            Math.max(3, (w.total / max) * 78) +
            '%" title="' +
            money(w.total) +
            '"></div><small>' +
            esc(w.label) +
            "</small></div>",
        )
        .join("") +
      "</div>"
    );
  }
  function dashboard() {
    const open = state.boxes.filter((b) => b.status !== "closed");
    const total = open.reduce((sum, b) => sum + b.balance, 0);
    const ready = open.filter((b) => b.available && b.balance);
    const available = ready.reduce((sum, b) => sum + b.balance, 0);
    return (
      `<section class="balance-card summary">
    <div><div class="balance-label">Ընդհանուր խնայողություններ</div><div class="balance">${money(total)}</div>
    <div class="balance-note">Փորձնական հաշիվ · Բանկ միացված չէ</div></div>
    <div class="summary-actions">${newBtn}
    ${ready.length ? `<button class="ready-link" data-action="available">Հասանելի է դուրսբերման՝ ${money(available)} →</button>` : '<button class="ready-link" data-page="market">Ընտրել ապրանք →</button>'}</div>
    </section>
    ${groups(open, true)}` +
      '<div class="lower"><section class="panel"><div class="section-head"><h2>Խնայողությունների ընթացք</h2><span class="term">Վերջին 7 շաբաթը</span></div>' +
      chart() +
      '<div class="panel-note">Խնայողությունների պատմությունը՝ շաբաթական լիցքավորումների ընդհանուր չափը։</div></section><section class="panel"><div class="section-head"><h2>Վերջին գործարքները</h2><button class="link-btn" data-page="history">Բոլորը →</button></div>' +
      (state.transactions.length
        ? state.transactions.slice(0, 4).map(tx).join("")
        : empty("Դեռ գործարքներ չկան։")) +
      "</section></div>"
    );
  }
  function groups(items, preview = false) {
    if (!items.length)
      return empty(
        preview
          ? 'Սկսիր առաջին նպատակից կամ <button class="link-btn" data-page="market">ընտրիր ապրանք</button>'
          : "Այս բաժնում խնայատուփեր չկան։",
      );
    return [true, false]
      .map((shop) => {
        const list = items.filter((b) => Boolean(b.sku) === shop);
        if (!list.length) return "";
        const link =
          preview && list.length > 3
            ? '<button class="link-btn" data-action="all-boxes">Բոլորը →</button>'
            : shop
              ? '<a class="link-btn" href="/store">Խանութ ↗</a>'
              : "";
        return `<section class="goal-group"><div class="section-head"><h2>${shop ? "Իմ գնումները" : "Իմ նպատակները"} (${list.length})</h2>${link}</div><div class="box-grid">${(preview ? list.slice(0, 3) : list).map(boxCard).join("")}</div></section>`;
      })
      .join("");
  }
  function boxes() {
    const filters = {
      all: "Բոլորը",
      active: "Ակտիվ",
      available: "Հասանելի",
      closed: "Փակված",
    };
    const filtered = state.boxes.filter(
      (b) =>
        boxFilter === "all" ||
        (boxFilter === "available" ? b.available : b.status === boxFilter),
    );
    return (
      heading(
        "Իմ խնայատուփերը",
        "Ստեղծիր նպատակ, ընտրիր ժամկետ և հետևիր առաջընթացին։",
        newBtn,
      ) +
      '<div class="filters">' +
      Object.entries(filters)
        .map(
          ([key, label]) =>
            '<button class="chip ' +
            (key === boxFilter ? "active" : "") +
            '" data-box-filter="' +
            key +
            '">' +
            label +
            "</button>",
        )
        .join("") +
      "</div>" +
      groups(filtered)
    );
  }
  function history() {
    const filters = {
      all: "Բոլորը",
      deposit: "Լիցքավորում",
      out: "Դուրսբերում",
    };
    const rows = state.transactions.filter(
      (t) =>
        historyFilter === "all" ||
        (historyFilter === "out"
          ? t.type !== "deposit"
          : t.type === historyFilter),
    );
    return (
      heading(
        "Գործարքների պատմություն",
        "Հետևիր բոլոր փորձնական լիցքավորումներին և դուրսբերումներին։",
      ) +
      '<div class="filters">' +
      Object.entries(filters)
        .map(
          ([key, label]) =>
            '<button class="chip ' +
            (key === historyFilter ? "active" : "") +
            '" data-history-filter="' +
            key +
            '">' +
            label +
            "</button>",
        )
        .join("") +
      '</div><section class="panel">' +
      (rows.length ? rows.map(tx).join("") : empty("Գործարքներ չկան։")) +
      "</section>"
    );
  }
  const products = [
    {
      name: "Սմարթֆոն",
      price: 450000,
      category: "tech",
      shop: "Տեխնիկայի խանութ",
      icon: "📱",
    },
    {
      name: "Ճանապարհորդություն",
      price: 300000,
      category: "travel",
      shop: "Տուրիստական գործակալություն",
      icon: "✈️",
    },
    {
      name: "Հարմարավետ բազմոց",
      price: 280000,
      category: "home",
      shop: "Կահույքի խանութ",
      icon: "🛋️",
    },
    {
      name: "Նոթբուք",
      price: 500000,
      category: "tech",
      shop: "Տեխնիկայի խանութ",
      icon: "💻",
    },
    {
      name: "Ավտոմեքենայի սպասարկում",
      price: 120000,
      category: "car",
      shop: "Ավտոսպասարկման կենտրոն",
      icon: "🚗",
    },
    {
      name: "Նվերների հավաքածու",
      price: 60000,
      category: "gift",
      shop: "Նվերների խանութ",
      icon: "🎁",
    },
  ];
  function market() {
    return (
      heading(
        "Նպատակային գնումներ",
        "Ընտրիր՝ ինչի համար ես խնայում։",
        '<a class="btn primary" href="/store">Mobi խանութ ↗</a>',
      ) +
      '<div class="notice">Ցուցադրական կատալոգ. գները և գործընկերները պայմանական են, իրական գնումներ հասանելի չեն։</div><div class="box-grid">' +
      products
        .map(
          (p, i) =>
            '<article class="market-card"><div class="product-art cat-' +
            p.category +
            '">' +
            glyph(p.category) +
            "</div><p>" +
            p.shop +
            "</p><h3>" +
            p.name +
            '</h3><div class="price">' +
            money(p.price) +
            '</div><button class="btn primary full" data-action="product" data-id="' +
            i +
            '">Կուտակել ImDram-ով</button></article>',
        )
        .join("") +
      "</div>"
    );
  }
  function settings() {
    return (
      heading(
        "Կարգավորումներ",
        "Փորձարկիր ImDram-ի ֆինանսական հոսքերը առանց իրական վճարումների։",
      ) +
      '<div class="notice">Տվյալները պահվում են քո Supabase հաշվում։ Բանկային հաշիվներ, քարտեր և իրական դրամական միջոցներ չեն օգտագործվում։</div><div class="settings-grid"><section class="panel"><h2>Փորձնական ամսաթիվ</h2><p>Փոխիր սիմուլյացիայի օրը՝ ստուգելու ժամկետի ավարտը, 7-օրյա պատուհանը և դուրսբերումը։</p><form id="dateForm"><div class="field"><label for="demoDate">Ընթացիկ ամսաթիվ</label><input type="date" id="demoDate" name="date" required value="' +
      state.today +
      '"></div><button class="btn primary" type="submit">Փոխել ամսաթիվը</button><button class="btn secondary" type="button" data-action="advance-date">＋ 30 օր</button></form></section><section class="panel"><h2>Demo տվյալների մաքրում</h2><p>Ջնջում է բոլոր ներկայիս փորձնական խնայատուփերն ու գործարքները այս հաշվից։</p><button class="btn danger" data-action="reset">Մաքրել տվյալները</button></section><section class="panel"><h2>Բանկային ինտեգրում</h2><p>Այս պահին օգտագործվում է տեղական DemoBank adapter։ Հետագա փուլում այն պետք է փոխարինվի բանկի հաստատված API ինտեգրմամբ։</p><span class="status active">Demo · offline</span></section></div>'
    );
  }
  const weekdays = [
    "կիրակի",
    "երկուշաբթի",
    "երեքշաբթի",
    "չորեքշաբթի",
    "հինգշաբթի",
    "ուրբաթ",
    "շաբաթ",
  ];
  const weekday = (d) => new Date(d + "T00:00:00Z").getUTCDay();
  const weekly = (b) =>
    b.frequency === "weekly" &&
    !b.closed_at &&
    !b.release_at &&
    b.remaining > 0 &&
    b.status === "active";
  function reminderPanel() {
    const boxes = state.boxes.filter(weekly);
    if (
      page !== "settings" &&
      (!["dashboard", "boxes"].includes(page) || !boxes.length)
    )
      return "";
    const now = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Yerevan",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const due = boxes.filter(
      (b) =>
        b.start_date < now &&
        now < b.unlock_date &&
        weekday(now) === weekday(b.start_date) &&
        !state.transactions.some(
          (t) => t.box_id === b.id && t.date === now && t.type === "deposit",
        ),
    );
    return `<aside class="weekly"><div><strong>Շաբաթական հիշեցումներ</strong>
 <p>Ամեն շաբաթ՝ խնայատուփը բացելու օրը, Երևանի ժամանակով առավոտյան 10–11-ին։</p>
 ${due.map((b) => `<p><b>Այսօր լիցքավորման օրն է · ${esc(b.name)}</b> <button class="link-btn" data-action="deposit" data-id="${b.id}">Ավելացնել ${money(b.suggested)} →</button></p>`).join("")}
 <span id="push-msg" role="status"></span></div><button hidden id="push-toggle" class="btn secondary"></button></aside>`;
  }
  let deviceEnabled = false;
  async function preparePush() {
    const button = $("#push-toggle"),
      msg = $("#push-msg");
    if (!button) return;
    if (!(
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window
    )) {
      msg.textContent =
        "Սարքի ծանուցումները հասանելի չեն։ iPhone-ում կայքն ավելացրու գլխավոր էկրանին և բացիր այնտեղից։";
      return;
    }
    function label() {
      button.hidden = false;
      button.disabled = false;
      button.textContent = deviceEnabled
        ? "Անջատել այս սարքում"
        : "Միացնել այս սարքում";
    }
    try {
      await navigator.serviceWorker.register("/sw.js");
      const reg = await navigator.serviceWorker.ready;
      let sub = await reg.pushManager.getSubscription();
      deviceEnabled = sub
        ? (
            await request("/api/push", {
              action: "check",
              endpoint: sub.endpoint,
            })
          ).enabled
        : false;
      label();
      button.onclick = async () => {
        button.disabled = true;
        try {
          if (deviceEnabled) {
            await request("/api/push", {
              action: "disable",
              endpoint: sub.endpoint,
            });
            deviceEnabled = false;
            await sub.unsubscribe();
            sub = null;
            msg.textContent = "Ծանուցումներն անջատված են։";
          } else {
            if ((await Notification.requestPermission()) !== "granted") {
              msg.textContent =
                "Թույլատրիր ծանուցումները բրաուզերի կայքի կարգավորումներում։";
              return;
            }
            if (sub) await sub.unsubscribe();
            const { publicKey } = await import("../public/push-key");
            sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: publicKey,
            });
            await request("/api/push", { action: "enable", ...sub.toJSON() });
            deviceEnabled = true;
            msg.textContent =
              "Միացված է այս սարքի բոլոր շաբաթական խնայատուփերի համար։";
          }
        } catch {
          msg.textContent = "Չհաջողվեց փոխել ծանուցումները։ Կրկին փորձիր։";
        } finally {
          label();
        }
      };
    } catch {
      msg.textContent = "Սարքի ծանուցումները հասանելի չեն։";
    }
  }
  function render() {
    $("#main-nav").innerHTML = Object.entries(pages)
      .map(
        ([key, [icon, label]]) =>
          '<button data-page="' +
          key +
          '" class="' +
          (key === page ? "active" : "") +
          '" ' +
          (key === page ? 'aria-current="page"' : "") +
          '><span class="nav-icon" aria-hidden="true">' +
          glyph(key) +
          "</span>" +
          label +
          "</button>",
      )
      .join("");
    $("#top-page").textContent = pages[page][1];
    if (!state) return;
    $("#demo-today").textContent = formatDate(state.today);
    content.innerHTML = { dashboard, boxes, history, market, settings }[page]();
    content.insertAdjacentHTML("afterbegin", reminderPanel());
    preparePush();
    if (page === "settings")
      $("#dateForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        await mutation(
          "/api/demo/date",
          { date: new FormData(e.target).get("date") },
          "Ամսաթիվը թարմացվեց։",
        );
      });
  }
  function showDialog(title, sub, body) {
    dialog.innerHTML =
      '<div class="modal-title"><h2>' +
      title +
      '</h2><button class="icon-btn" data-action="close-dialog" aria-label="Փակել">×</button></div>' +
      (sub ? '<p class="modal-sub">' + sub + "</p>" : "") +
      body;
    if (!dialog.open) dialog.showModal();
  }
  function createDialog(
    prefill: {
      name?: string;
      category?: string;
      price?: number;
      term?: string;
      sku?: string;
    } = {},
  ) {
    showDialog(
      "Նոր խնայատուփ",
      "Նշիր՝ ինչի համար ես կուտակում։",
      '<form id="create-form"><div class="field"><label for="name">Նպատակի անվանում</label><input id="name" name="name" maxlength="80" required placeholder="Օր. Նոր հեռախոս" value="' +
        esc(prefill.name || "") +
        '"></div><div class="field"><label for="category">Կատեգորիա</label><select id="category" name="category">' +
        Object.entries(categories)
          .map(
            ([key, c]) =>
              '<option value="' +
              key +
              '" ' +
              (key === (prefill.category || "other") ? "selected" : "") +
              ">" +
              c.name +
              "</option>",
          )
          .join("") +
        '</select></div><div class="field"><label for="target">Նպատակային գումար (֏)</label><input type="number" id="target" name="target" min="1" max="100000000" step="1" required placeholder="300000" value="' +
        (prefill.price || "") +
        '"></div><div class="field-row"><div class="field"><label for="term">Ժամկետ</label><select id="term" name="term"><option value="1">1 ամիս</option><option value="3" selected>3 ամիս</option><option value="6">6 ամիս</option><option value="12">1 տարի</option></select></div><div class="field"><label for="frequency">Հաճախականություն</label><select id="frequency" name="frequency"><option value="daily">Ամեն օր</option><option value="weekly" selected>Ամեն շաբաթ</option></select></div></div><div class="form-preview"><span id="preview-label">Շաբաթական մոտ</span><b id="preview-amount">0 ֏</b></div><div class="modal-sub" id="preview-date"></div><p class="error" id="form-error"></p><button class="btn primary full" type="submit">Ստեղծել խնայատուփ</button></form>',
    );
    const form = $("#create-form");
    form.querySelector(".form-preview").insertAdjacentHTML(
      "beforebegin",
      `<fieldset class="modes"><legend>Կուտակման ռեժիմ</legend>${Object.entries(
        modes,
      )
        .map(
          ([key, [name, help]]) =>
            `<label><input type="radio" name="mode" value="${key}" ${key === "free" ? "checked" : ""}><span><b>${name}</b>${help}</span></label>`,
        )
        .join("")}</fieldset>`,
    );
    if (prefill.term) $("#term").value = prefill.term;
    const category = $("#category").closest(".field");
    if (prefill.price && prefill.name) category.hidden = true;
    else {
      const optional = document.createElement("details");
      optional.innerHTML = "<summary>Կատեգորիա (ըստ ցանկության)</summary>";
      form.insertBefore(optional, form.querySelector(".form-preview"));
      optional.append(category);
    }
    if (prefill.price && prefill.name) {
      $("#name").closest(".field").hidden = true;
      $("#target").closest(".field").hidden = true;
      $(".modal-title h2").textContent = prefill.name;
      $(".modal-sub").textContent = money(prefill.price) + " · Փորձնական գին";
    }
    function update() {
      const f = new FormData(form),
        end = month(state.today, Number(f.get("term"))),
        days = Math.round(
          (Date.parse(end) - Date.parse(state.today)) / 86400000,
        );
      const weekly = f.get("frequency") === "weekly";
      $("#preview-label").textContent = weekly ? "Շաբաթական մոտ" : "Օրական մոտ";
      $("#preview-amount").textContent = money(
        Math.ceil(
          (Number(f.get("target")) || 0) /
            Math.max(1, Math.ceil(days / (weekly ? 7 : 1))),
        ),
      );
      $("#preview-date").textContent =
        "Ավարտի ամսաթիվ՝ " +
        formatDate(end) +
        "։" +
        (weekly
          ? " Լիցքավորում՝ ամեն " + weekdays[weekday(state.today)] + "։"
          : "");
    }
    form.addEventListener("input", update);
    update();
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form);
      await mutation(
        "/api/boxes",
        {
          mode: f.get("mode"),
          sku: prefill.sku,
          name: f.get("name"),
          category: f.get("category"),
          target: Number(f.get("target")),
          term: Number(f.get("term")),
          frequency: f.get("frequency"),
        },
        "Խնայատուփը ստեղծվեց։",
        form,
      );
    });
  }
  function depositDialog(b) {
    showDialog(
      "Լիցքավորել խնայատուփը",
      esc(b.name) + " · փորձնական գործարք",
      '<div class="notice">Իրական վճարում չի կատարվի։</div><form id="deposit-form"><div class="field"><label for="deposit-amount">Լիցքավորման գումար (֏)</label><input id="deposit-amount" name="amount" type="number" required min="1" max="' +
        b.remaining +
        '" step="1" value="' +
        b.suggested +
        '"></div><div class="form-preview"><span>Նոր մնացորդ</span><b id="new-balance">' +
        money(b.balance + b.suggested) +
        '</b></div><p class="error" id="form-error"></p><button class="btn primary full" type="submit">Շարունակել փորձնական բանկում →</button></form>',
    );
    const form = $("#deposit-form");
    form.addEventListener(
      "input",
      () =>
        ($("#new-balance").textContent = money(
          b.balance + (Number($("#deposit-amount").value) || 0),
        )),
    );
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      await startBank(
        form,
        b.id,
        "deposit",
        Number(new FormData(form).get("amount")),
      );
    });
  }
  function detailDialog(b) {
    const rows = [
      ["Ռեժիմ", modes[b.mode]?.[0] || "Նախկին պայմաններ"],
      ["Նպատակ", money(b.target)],
      ["Մնացորդ", money(b.balance)],
      ["Սկիզբ", formatDate(b.start_date)],
      ["Պլանի ավարտ", formatDate(b.unlock_date)],
      ["Հասանելիություն", access(b)],
    ];
    const btn = (action, label) =>
      `<button class="btn secondary full mode-action" data-action="${action}" data-id="${b.id}">${label}</button>`;
    let buttons = "";
    if (!b.closed_at) {
      if (b.status === "active" && b.remaining && !b.release_at)
        buttons += btn("deposit", "Լիցքավորել");
      if (b.available)
        buttons += btn("withdraw", b.balance ? "Հանել գումարը" : "Փակել");
      else if (!b.mode || !b.balance)
        buttons += btn(
          "early-close",
          b.balance ? "Վաղաժամկետ փակել" : "Փակել դատարկ խնայատուփը",
        );
    }
    showDialog(
      esc(b.name),
      modes[b.mode]?.[1] || "Խնայատուփի մանրամասներ",
      '<div class="detail-list">' +
        rows
          .map(([k, v]) => "<div><span>" + k + "</span><b>" + v + "</b></div>")
          .join("") +
        "</div>" +
        buttons +
        requestButton(b),
    );
  }
  function withdrawDialog(b, early = false) {
    const note =
      "Հաստատելուց հետո ամբողջ մնացորդը կվերադարձվի, իսկ խնայատուփը կփակվի։";
    showDialog(
      early ? "Վաղաժամկետ փակել" : "Հանել գումարը",
      esc(b.name),
      '<div class="notice">' +
        note +
        ' Իրական փոխանցում չի կատարվում։</div><div class="form-preview"><span>Վերադարձվող գումար</span><b>' +
        money(b.balance) +
        '</b></div><form id="withdraw-form"><p class="error" id="form-error"></p><div class="dialog-actions"><button type="button" class="btn secondary" data-action="close-dialog">Չեղարկել</button><button class="btn ' +
        (early ? "danger" : "primary") +
        '" type="submit">Դեպի փորձնական բանկ →</button></div></form>',
    );
    const form = $("#withdraw-form");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      await startBank(form, b.id, early ? "early-close" : "withdraw");
    });
  }
  async function startBank(form, id, kind, amount?: number) {
    const submit = form.querySelector("[type=submit]");
    submit.disabled = true;
    try {
      const { token } = await request("/api/bank/start", { id, kind, amount });
      location.assign("/bank#" + token);
    } catch (e) {
      form.querySelector("#form-error").textContent = e.message;
      submit.disabled = false;
    }
  }
  async function mutation(path, data, message, form?: HTMLFormElement) {
    const btn = form?.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      await request(path, data);
      if (path === "/api/boxes") {
        boxFilter = "all";
        go("boxes");
      }
      await refresh();
      if (dialog.open) dialog.close();
      toast(message);
    } catch (e) {
      const error = form?.querySelector<HTMLButtonElement>("#form-error");
      if (error) error.textContent = e.message;
      else toast(e.message, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") $("#sidebar").classList.remove("open");
  });
  document.addEventListener("click", async (e) => {
    if (
      !(e.target as Element).closest("#menu-toggle, #sidebar") ||
      (e.target as Element).closest(".brand")
    )
      $("#sidebar").classList.remove("open");
    const button = (e.target as Element).closest("button");
    if (!button) return;
    if (button.dataset.page) {
      if (button.dataset.page === "boxes") boxFilter = "all";
      if (button.dataset.page === page) render();
      go(button.dataset.page);
      return;
    }
    if (button.dataset.boxFilter) {
      boxFilter = button.dataset.boxFilter;
      render();
      return;
    }
    if (button.dataset.historyFilter) {
      historyFilter = button.dataset.historyFilter;
      render();
      return;
    }
    const action = button.dataset.action;
    if (!action) return;
    const b = state?.boxes.find((b) => b.id === Number(button.dataset.id));
    if (action === "create") createDialog();
    if (action === "product") createDialog(products[Number(button.dataset.id)]);
    if (action === "available" || action === "all-boxes") {
      boxFilter = action === "available" ? "available" : "all";
      go("boxes");
    }
    if (action === "request" || action === "cancel-request") {
      const cancel = action === "cancel-request";
      showDialog(
        cancel ? "Չեղարկե՞լ հայտը։" : "Դուրսբերման հայտ",
        esc(b.name) + " · " + money(b.balance),
        `<p>${cancel ? "Կարող ես նոր հայտ ներկայացնել։ 48 ժամը կհաշվվի նորից։" : "Լիցքավորումները կդադարեն։ 48 ժամ հետո կարող ես առանձին հաստատել գործարքը։ Գումարն ինքնաբերաբար չի փոխանցվի։"}</p><form id="release"><p id="form-error" class="error"></p><button type="submit" class="btn primary full">Հաստատել</button></form>`,
      );
      $("#release").onsubmit = (e) => {
        e.preventDefault();
        mutation(
          "/api/request",
          { id: b.id, cancel },
          cancel ? "Հայտը չեղարկվեց։" : "Հայտն ընդունվեց։",
          e.target,
        );
      };
    }
    if (action === "buy" && b)
      location.assign("/store?checkout=" + b.id + "#" + b.sku);
    if (action === "deposit" && b) depositDialog(b);
    if (action === "details" && b) detailDialog(b);
    if (action === "withdraw" && b) withdrawDialog(b);
    if (action === "early-close" && b) withdrawDialog(b, true);
    if (action === "close-dialog") dialog.close();
    if (action === "advance-date")
      await mutation(
        "/api/demo/date",
        { date: day(state.today, 30) },
        "Demo ամսաթիվը տեղափոխվեց 30 օրով։",
      );
    if (action === "reset") {
      showDialog(
        "Մաքրել տվյալները",
        "Այս գործողությունը կջնջի բոլոր փորձնական փոփոխությունները։",
        '<div class="dialog-actions"><button class="btn secondary" data-action="close-dialog">Չեղարկել</button><button class="btn danger" data-action="confirm-reset">Մաքրել</button></div>',
      );
    }
    if (action === "confirm-reset")
      await mutation("/api/demo/reset", {}, "Տվյալները մաքրվեցին։");
  });
  $("#menu-toggle").addEventListener("click", () =>
    $("#sidebar").classList.toggle("open"),
  );
  $("#settings-shortcut").addEventListener("click", () => go("settings"));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  });
  window.addEventListener("hashchange", route);
  $("#logout").onclick = async () => {
    try {
      const sub = await (
        await navigator.serviceWorker?.getRegistration()
      )?.pushManager?.getSubscription();
      if (sub) {
        await sub.unsubscribe();
        await request("/api/push", {
          action: "disable",
          endpoint: sub.endpoint,
        });
      }
    } catch {}
    await request("/api/logout", {});
    location.replace("/");
  };
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) location.reload();
  });
  route();
  request("/api/me")
    .then(async ({ user }) => {
      if (!user) return location.replace("/login");
      request("/api/role")
        .then(({ data }) => {
          if (data === "admin" || data === "partner")
            $("#logout").insertAdjacentHTML(
              "beforebegin",
              data === "partner"
                ? '<a class="link-btn" href="/partner/dashboard">Իմ խանութը</a>'
                : '<a class="link-btn" href="/admin">Վիճակագրություն</a>',
            );
        })
        .catch(() => {});
      $(".user strong").textContent = user.name;
      $(".avatar").textContent = user.name[0].toUpperCase();
      catalog = await request("/api/phones").catch(() => []);
      await refresh();
      const params = new URLSearchParams(location.search);
      if (params.has("done")) {
        toast(
          params.get("done") === "cancel"
            ? "Գործարքը չեղարկվեց։"
            : "Փորձնական գործարքը կատարվեց։",
        );
        window.history.replaceState(null, "", "/dashboard" + location.hash);
      }
      if (params.has("sku")) {
        const phones = await request("/api/phones");
        const product = phones.find((p) => p.sku === params.get("sku"));
        window.history.replaceState(null, "", "/dashboard");
        if (product)
          createDialog({
            ...product,
            category: "tech",
            term: params.get("term"),
          });
        else toast("Ապրանքը չի գտնվել։", true);
      } else if (params.has("amount")) {
        const price = Number(params.get("amount"));
        window.history.replaceState(null, "", "/dashboard");
        if (Number.isSafeInteger(price) && price > 0 && price <= 100000000)
          createDialog({ price, term: params.get("term") });
      }
    })
    .catch((e) => {
      content.innerHTML =
        '<div class="notice">Չհաջողվեց միանալ սերվերին։ Թարմացրու էջը։</div>';
      toast(e.message, true);
    });
}
