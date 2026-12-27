import { demoRequest } from "../lib/cloud";
export async function mount() {
  const res = await demoRequest("/api/phones");
  const phones = await res.json();
  document.querySelector(".shelf").innerHTML = phones
    .map(
      ({ sku, name, price, color }) =>
        `<article id="${sku}" style="--tone:${color}"><div class="photo"><div class="back"><i></i><i></i><i></i></div><div class="front"></div></div>
<h3><a href="/products/${sku}">${name} ↗</a></h3><b>${price.toLocaleString("en-US")} ֏</b><div data-kasa="${sku}"></div></article>`,
    )
    .join("");
  const script = document.createElement("script");
  script.src = "/widget.js";
  document.body.append(script);
  document.getElementById(location.hash.slice(1))?.scrollIntoView();

  const params = new URLSearchParams(location.search);
  const modal = document.querySelector("dialog");
  const el = (s) => modal.querySelector(s);
  async function post(path, body) {
    const res = await demoRequest("/api/" + path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) throw Error(data.error);
    return data;
  }
  if (params.has("checkout") || params.has("receipt")) {
    modal.showModal();
    try {
      const receipt = params.has("receipt");
      const data = receipt
        ? await post("receipt", { token: params.get("receipt") })
        : await post("bank/start", {
            kind: "purchase",
            id: Number(params.get("checkout")),
          });
      const item = receipt
        ? data
        : await post("bank/view", { token: data.token });
      el("h2").textContent = receipt
        ? "Փորձնական գնումը կատարվեց ✓"
        : "Ստուգիր պատվերը";
      el("b").textContent = item.name;
      el("output").textContent = item.amount.toLocaleString("en-US") + " ֏";
      if (!receipt) {
        el("button").hidden = false;
        el("button").onclick = () => location.assign("/bank#" + data.token);
      } else el("a").href = "/dashboard#history";
    } catch (e) {
      el(".result").hidden = true;
      el("[role=alert]").textContent = e.message;
    }
  }
}
