import { demoRequest } from "../lib/cloud";
export async function mount() {
  const $ = (s) => document.querySelector(s);
  const filter = $("select"),
    button = $("button");
  type Metrics = {
    sku: string | null;
    title: string | null;
    merchant: string | null;
  } & Record<keyof typeof fields, number>;
  let rows: Metrics[] = [];
  const fields = {
    people: "Օգտատերեր",
    active: "Ակտիվ",
    goals: "Խնայատուփեր",
    funded: "Լրիվ կուտակված",
    clicks: "Բացումներ",
    signups: "Գրանցումներ",
    purchases: "Փորձնական գնումներ",
    abandoned: "Վաղաժամ փակումներ",
  };
  function draw() {
    const chosen = filter.value;
    const list = rows.filter((r) => !chosen || r.merchant === chosen);
    const total = list.find((r) => r.merchant === (chosen || null) && !r.sku);
    $("#numbers").replaceChildren(
      ...Object.entries(fields).map(([k, label]) => {
        const el = document.createElement("article"),
          n = document.createElement("strong");
        n.textContent = String(total[k]);
        el.append(label, n);
        return el;
      }),
    );
    for (const [selector, title, items] of [
      ["#stores", "Խանութ", list.filter((r) => r.merchant && !r.sku)],
      ["#items", "Ապրանք", list.filter((r) => r.sku)],
    ] as const) {
      const table = document.createElement("table");
      const header = table.createTHead().insertRow();
      for (const label of [title, ...Object.values(fields)]) {
        const th = document.createElement("th");
        th.textContent = label;
        header.append(th);
      }
      const body = table.createTBody();
      for (const item of items.sort((a, b) => b.people - a.people)) {
        const row = body.insertRow();
        for (const value of [
          item.title || item.merchant,
          ...Object.keys(fields).map((k) => item[k]),
        ])
          row.insertCell().textContent = String(value);
      }
      $(selector).replaceChildren(table);
    }
  }
  async function refresh() {
    button.disabled = true;
    $("#report").hidden = true;
    try {
      const result = await (await demoRequest("/api/admin")).json();
      if ("user" in result && !result.user)
        return location.replace("/login?from=admin");
      if (!result.data) throw Error(result.error || "Մուտքն արգելված է։");
      rows = result.data.rows;
      const old = filter.value;
      filter.replaceChildren(
        new Option("Բոլոր խանութները", ""),
        ...rows
          .filter((r) => r.merchant && !r.sku)
          .map((r) => new Option(r.merchant, r.merchant)),
      );
      filter.value = old;
      draw();
      $("#stamp").textContent =
        "Հարթակի հաստատված հաշիվներ՝ " +
        result.data.accounts +
        " · Թարմացվել է " +
        new Date().toLocaleString("hy-AM");
      $("#status").hidden = true;
      filter.hidden = button.hidden = $("#report").hidden = false;
    } catch (e) {
      $("#status").hidden = false;
      $("#status").textContent = e.message;
    } finally {
      button.disabled = false;
    }
  }
  filter.onchange = draw;
  button.onclick = refresh;
  window.onpageshow = (e) => {
    if (e.persisted) location.reload();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) $("#report").hidden = true;
    else refresh();
  });
  refresh();
}
