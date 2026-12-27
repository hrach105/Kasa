import { demoRequest } from "../lib/cloud";
export async function mount() {
  const $ = (s) => document.querySelector(s);
  const phones = await (await demoRequest("/api/phones")).json();
  const samples = {
    iris: [42, 33, 28, 17, 8],
    nova: [31, 23, 14, 19, 11],
    luna: [22, 28, 19, 14, 6],
  };
  const labels = ["0–24%", "25–49%", "50–74%", "75–99%", "100%"];
  $("#model").innerHTML = phones
    .map((p) => "<option>" + p.name + "</option>")
    .join("");
  function render() {
    const p = phones[$("#model").selectedIndex],
      counts = samples[p.sku];
    const buyers = counts.flatMap((n, i) =>
      Array.from({ length: n }, (_, j) =>
        Math.min(100, i * 25 + Math.floor((j * 25) / n)),
      ),
    );
    $("#count").textContent = buyers.length + " գնորդ";
    $("#bars").innerHTML = counts
      .map(
        (n, i) =>
          `<div class="row"><span>${labels[i]}</span><div><i style="width:${(100 * n) / Math.max(...counts)}%"></i></div><b>${n}</b></div>`,
      )
      .join("");
    const discount = parseInt($("#discount").value);
    $("s").textContent = p.price.toLocaleString("en-US") + " ֏";
    $("output").textContent =
      ((p.price * (100 - discount)) / 100).toLocaleString("en-US") + " ֏";
    const reach = buyers.filter((v) => v >= 100 - discount).length;
    $("#reach").textContent =
      reach +
      " գնորդի կուտակած գումարը կբավականացնի։ Զեղչի շնորհիվ՝ ևս " +
      (reach - counts[4]) +
      " գնորդ։";
    $("pre").textContent =
      '<div data-kasa="' +
      p.sku +
      '"></div>\n<script src="' +
      location.origin +
      '/widget.js"><\/script>';
    $("#copy").textContent = "Պատճենել կոդը";
  }
  $("#copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("pre").textContent);
      $("#copy").textContent = "Պատճենված է ✓";
    } catch {
      $("#copy").textContent = "Ընտրիր և պատճենիր վերևի կոդը";
    }
  };
  $("#model").onchange = $("#discount").onchange = render;
  render();
}
