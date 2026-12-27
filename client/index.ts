import { demoRequest } from "../lib/cloud";
export async function mount() {
  const $ = (s) => document.querySelector(s);
  const calc = $("#calc"),
    auth = $("#auth"),
    modal = $("dialog");
  let register = true,
    destination = "/dashboard",
    user;
  const week = $("#week");
  week.oninput = () => calculate(true);
  function calculate(sliding = false) {
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Yerevan",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const start = new Date(today + "T00:00:00Z"),
      end = new Date(start);
    end.setUTCDate(1);
    end.setUTCMonth(end.getUTCMonth() + Number(calc.elements.term.value));
    const last = new Date(
      Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
    );
    end.setUTCDate(Math.min(start.getUTCDate(), last.getUTCDate()));
    const amount = Math.ceil(
      Number(calc.elements.amount.value) /
        Math.ceil((end.getTime() - start.getTime()) / 604800000),
    );
    const count = Math.ceil((end.getTime() - start.getTime()) / 604800000);

    week.max = count;
    if (sliding !== true) week.value = Math.round(count / 2);
    const n = Number(week.value),
      target = Number(calc.elements.amount.value);
    const total = Math.min(amount * n, target);
    const valid = calc.checkValidity();
    const ratio = valid ? total / target : 0;
    $("#when").textContent =
      n + " շաբաթ անց · " + Math.floor(ratio * 100) + "%";
    $("#projected").textContent = valid
      ? total.toLocaleString("en-US") + " ֏"
      : "—";
    $("#goal").textContent = valid
      ? " / " + target.toLocaleString("en-US") + " ֏"
      : "";
    $("#coins").innerHTML = Array.from(
      { length: Math.ceil(ratio * 20) },
      (_, i) =>
        '<use href="#coin" x="' +
        (i % 2 ? 68 : 25) +
        '" y="' +
        (121 - Math.floor(i / 2) * 6) +
        '"/>',
    ).join("");
    $("output").textContent = calc.checkValidity()
      ? amount.toLocaleString("en-US") + " ֏"
      : "—";
  }
  document.querySelectorAll<HTMLButtonElement>("[data-sum]").forEach(
    (button) =>
      (button.onclick = () => {
        calc.elements.amount.value = button.dataset.sum;
        calc.elements.term.value = button.dataset.months;
        calculate();
        document.querySelector(".hero").scrollIntoView({ block: "start" });
        calc.elements.amount.focus({ preventScroll: true });
      }),
  );
  calc.oninput = calculate;
  calculate();
  async function route(path: string) {
    if (path === "/dashboard") {
      const { data } = await (await demoRequest("/api/role")).json();
      if (data === "admin") path = "/admin";
      if (data === "partner") path = "/partner/dashboard";
    }
    location.assign(path);
  }
  function openForm(create, path = "/dashboard") {
    destination = path;
    if (user) return route(path);
    register = create;
    const name = auth.elements.name;
    name.required = create;
    name.parentElement.hidden = !create;
    auth.elements.password.autocomplete = create
      ? "new-password"
      : "current-password";
    $("dialog h2").textContent = create ? "Ստեղծիր հաշիվ" : "Մուտք";
    $("#auth button").textContent = create ? "Գրանցվել" : "Մուտք գործել";
    $("#switch").textContent = create
      ? "Արդեն ունե՞ս հաշիվ։ Մուտք"
      : "Դեռ հաշիվ չունե՞ս։ Գրանցվել";
    $("[role=alert]").textContent = "";
    if (!modal.open) modal.showModal();
  }
  $("#switch").onclick = () => openForm(!register, destination);
  $("#close").onclick = () => modal.close();
  $("#login").onclick = () => openForm(false);
  $("#register").onclick = () => openForm(true);
  calc.onsubmit = (e) => {
    e.preventDefault();
    openForm(
      true,
      "/dashboard?" +
        new URLSearchParams({
          amount: calc.elements.amount.value,
          term: calc.elements.term.value,
        }),
    );
  };
  auth.onsubmit = async (e) => {
    e.preventDefault();
    const btn = $("#auth button");
    btn.disabled = true;
    try {
      const res = await demoRequest(register ? "/api/register" : "/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(auth))),
      });
      const data = await res.json();
      if (!res.ok) throw Error(data.error);
      if (data.confirm) {
        auth.reset();
        openForm(false, destination);
        $("[role=alert]").textContent =
          "Ստուգիր էլ․ փոստդ։ Հաստատիր հասցեդ ստացված հղումով, հետո մուտք գործիր։";
        return;
      }
      await route(destination);
    } catch (err) {
      $("[role=alert]").textContent = err.message;
    } finally {
      btn.disabled = false;
    }
  };
  window.onpageshow = (e) => {
    if (e.persisted) location.reload();
  };
  ({ user } = await (await demoRequest("/api/me")).json());
  const params = new URLSearchParams(location.search);
  if (params.get("from") === "partner")
    return openForm(false, "/partner/dashboard");
  if (
    user &&
    location.pathname === "/login" &&
    !params.has("from") &&
    !params.has("sku")
  )
    return route("/dashboard");
  if (params.get("from") === "admin") {
    openForm(false, "/admin");
    return;
  }
  if (params.has("sku")) {
    const query = new URLSearchParams({
      sku: params.get("sku"),
      term: params.get("term") || "6",
    });
    openForm(true, "/dashboard?" + query);
  }
  if (user && location.hash.includes("access_token"))
    location.replace("/dashboard");
  if (user)
    $("#account").innerHTML =
      '<a class="primary" href="/dashboard">Իմ էջը →</a>';
  else if (location.pathname === "/login" || location.search === "?login=1")
    openForm(false);
}
