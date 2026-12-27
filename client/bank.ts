import { demoRequest } from "../lib/cloud";
export async function mount() {
  const $ = (s) => document.querySelector(s);
  const token = location.hash.slice(1);
  async function send(action) {
    const r = await demoRequest("/api/bank/" + action, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const data = await r.json();
    if (!r.ok) throw Error(data.error);
    return data;
  }
  function error(e) {
    $("#info").hidden = true;
    $("a").hidden = false;
    $("[role=alert]").textContent = e.message;
  }
  try {
    const op = await send("view");
    $("h2").textContent = {
      deposit: "Խնայատուփի լիցքավորում",
      withdraw: "Գումարի դուրսբերում",
      "early-close": "Վաղաժամկետ փակում",
      purchase: "Վճարում Mobi խանութին",
    }[op.kind];
    $("b").textContent = op.name;
    $("output").textContent = op.amount.toLocaleString("en-US") + " ֏";
    $("#info").hidden = false;
    for (const button of document.querySelectorAll("button"))
      button.onclick = async () => {
        $("#confirm").disabled = $("#cancel").disabled = true;
        try {
          await send(button.id);
          const done = button.id === "cancel" ? "cancel" : op.kind;
          location.replace(
            op.kind === "purchase" && done === "purchase"
              ? "/store?receipt=" + token
              : "/dashboard?done=" + done + "#boxes",
          );
        } catch (e) {
          error(e);
        }
      };
  } catch (e) {
    error(e);
  }
}
