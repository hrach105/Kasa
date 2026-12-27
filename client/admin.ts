import { demoRequest } from "../lib/cloud";
export async function mount(partner = false) {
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
    const chosen = partner ? rows[0].merchant : filter.value;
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
  async function rpc(path: string, input: object) {
    const res = await (
      await demoRequest(path, { body: JSON.stringify(input) })
    ).json();
    if (res.error) throw Error(res.error);
    return res.data;
  }
  function line(
    label: string,
    caption: string,
    action: () => Promise<void>,
    sku?: string,
  ) {
    const el = document.createElement("div"),
      b = document.createElement("button");
    el.append(label);
    if (sku) {
      const link = document.createElement("a");
      link.href = "/products/" + encodeURIComponent(sku);
      link.textContent = "Տեսնել ապրանքը ↗";
      el.append(link);
    }
    b.textContent = caption;
    b.onclick = async () => {
      b.disabled = true;
      $("#feedback").textContent = "";
      try {
        await action();
      } catch (e) {
        $("#feedback").textContent = e.message;
      } finally {
        b.disabled = false;
      }
    };
    el.append(b);
    return el;
  }
  async function manage(action: string, shop: string, address: string) {
    const list = await rpc("/api/manage", { action, shop, address });
    $("#members").replaceChildren(
      ...list.map((m) =>
        line(m.shop + " · " + m.email, "Հետ վերցնել", async () => {
          if (confirm(m.email + " · Հետ վերցնե՞լ հասանելիությունը։"))
            await manage("revoke", m.shop, m.id);
        }),
      ),
    );
    $("#feedback").textContent =
      action === "grant"
        ? "Հասանելիությունը տրված է։"
        : action === "revoke"
          ? "Հասանելիությունը հետ է վերցվել։"
          : list.length
            ? ""
            : "Դեռ պատասխանատու չկա։";
  }
  async function refresh() {
    button.disabled = true;
    $("#report").hidden = true;
    try {
      const result = await (
        await demoRequest(partner ? "/api/partner" : "/api/admin")
      ).json();
      if ("user" in result && !result.user)
        return location.replace(
          partner ? "/login?from=partner" : "/login?from=admin",
        );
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
      if (partner) {
        $("h1").textContent = result.data.merchant;
        $("#products").replaceChildren(
          ...rows
            .filter((r) => r.sku)
            .map((r: any) =>
              line(
                r.title,
                r.enabled ? "Դադարեցնել" : "Վերսկսել",
                async () => {
                  await rpc("/api/product-status", {
                    product: r.sku,
                    available: !r.enabled,
                  });
                  await refresh();
                },
                r.sku,
              ),
            ),
        );
      } else {
        const sel = $("#access select");
        const prev = sel.value;
        sel.replaceChildren(
          ...rows
            .filter((r) => r.merchant && !r.sku)
            .map((r) => new Option(r.merchant, r.merchant)),
        );
        if (prev) sel.value = prev;
        $("#access").onsubmit = async (e) => {
          e.preventDefault();
          const btn = $("#access button");
          btn.disabled = true;
          try {
            await manage("grant", sel.value, $("#access input").value.trim());
            $("#access input").value = "";
          } catch (e) {
            $("#feedback").textContent = e.message;
          } finally {
            btn.disabled = false;
          }
        };
        await manage("list", "", "");
      }
      draw();
      $("#stamp").textContent =
        (partner
          ? "Թարմացվել է "
          : "Հարթակի հաստատված հաշիվներ՝ " +
            result.data.accounts +
            " · Թարմացվել է ") + new Date().toLocaleString("hy-AM");
      $("#status").hidden = true;
      filter.hidden = partner;
      button.hidden = $("#report").hidden = false;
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
