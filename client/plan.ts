import { demoRequest } from "../lib/cloud";
export async function mount() {
  const $ = (s) => document.querySelector(s);
  $("#close").onclick = () => parent.postMessage("kasa-close", "*");
  const phones = await (await demoRequest("/api/phones")).json();
  const phone = phones.find(
    (p) => p.sku === new URLSearchParams(location.search).get("sku"),
  );
  $("h2").textContent = phone?.name || "Ապրանքը չի գտնվել։";
  if (phone) {
    if (
      new URLSearchParams(location.search).get("widget") === "1" &&
      window.parent !== window
    )
      demoRequest("/api/open", {
        method: "POST",
        body: JSON.stringify({ sku: phone.sku }),
      }).catch(() => {});
    $("form").hidden = false;
    $("b").textContent = phone.price.toLocaleString("en-US") + " ֏";
    function update() {
      const term = Number($("select").value);
      const date = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Yerevan",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
      const start = new Date(date + "T00:00:00Z"),
        end = new Date(start);
      end.setUTCDate(1);
      end.setUTCMonth(end.getUTCMonth() + term);
      end.setUTCDate(
        Math.min(
          start.getUTCDate(),
          new Date(
            Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
          ).getUTCDate(),
        ),
      );
      $("output").textContent =
        Math.ceil(
          phone.price /
            Math.ceil((end.getTime() - start.getTime()) / 604800000),
        ).toLocaleString("en-US") + " ֏";
      $("a").href = "/?sku=" + phone.sku + "&term=" + term;
    }
    $("select").onchange = update;
    update();
  }
}
