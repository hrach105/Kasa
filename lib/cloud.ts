import { phones } from "./products";
import {
  changeRequest,
  boxView,
  validateBox,
  addMonths,
  todayInArmenia,
  validateAmount,
} from "../src/domain.mjs";
import { createClient } from "@supabase/supabase-js";
import { url, key } from "../public/cloud-config.js";
const client = createClient(url, key, {
  auth: { detectSessionInUrl: typeof window !== "undefined" },
});
const auth = client.auth;
let owner;
async function run(path, input) {
  if (path === "/api/open") {
    await client.rpc("imdram_open", { product: input.sku });
    return {};
  }
  if (path === "/api/phones") return phones;
  if (path === "/api/logout") {
    const { error } = await auth.signOut({ scope: "local" });
    if (error) throw error;
    return {};
  }
  if (path === "/api/register" || path === "/api/login") {
    const signup = path === "/api/register";
    const credentials = { email: input.email.trim(), password: input.password };
    const { data, error } = signup
      ? await auth.signUp({
          ...credentials,
          options: {
            data: {
              name: input.name.trim().slice(0, 60),
              imdram_origin: phones.find(
                (p) =>
                  p.sku === new URLSearchParams(location.search).get("sku"),
              )?.sku,
            },
          },
        })
      : await auth.signInWithPassword(credentials);
    if (error)
      throw Error(
        error.status === 429
          ? "Չափազանց շատ փորձեր։ Փորձիր ավելի ուշ։"
          : signup
            ? "Ստուգիր էլ․ հասցեն ու գաղտնաբառը։"
            : "Ստուգիր մուտքի տվյալները և հաստատիր էլ․ հասցեդ։",
      );
    return { confirm: !data.session };
  }
  const {
    data: { session },
  } = await auth.getSession();
  const user = session?.user;
  if (!user) {
    if (path === "/api/me" || path === "/api/admin" || path === "/api/partner")
      return { user: null };
    throw Error("Նախ մուտք գործիր։");
  }
  if (owner && owner !== user.id)
    throw Error("Հաշիվը փոխվել է։ Թարմացրու էջը։");
  owner = user.id;
  if (path === "/api/role") {
    const [o, s] = await Promise.all([
      client.rpc("imdram_is_owner"),
      client.rpc("imdram_store"),
    ]);
    return { data: o.data ? "admin" : s.data ? "partner" : "user" };
  }
  if (
    path === "/api/partner" ||
    path === "/api/manage" ||
    path === "/api/product-status"
  ) {
    const { data, error } = await (path === "/api/manage"
      ? client.rpc("imdram_manage", input)
      : path === "/api/product-status"
        ? client.rpc("imdram_set_product", input)
        : client.rpc("imdram_partner_report"));
    if (error)
      throw Error(
        error.code === "P0002"
          ? "Հաստատված հաշիվ չի գտնվել։"
          : error.code === "23505"
            ? "Այս հաշիվն արդեն կցված է խանութի։"
            : error.message === "Owner"
              ? "Գլխավոր ադմինին խանութ կցել հնարավոր չէ։"
              : "Հասանելիություն չկա կամ հարցումը ձախողվեց։",
      );
    return { data };
  }
  if (path === "/api/admin" || path === "/api/owner") {
    const { data, error } = await client.rpc(
      path === "/api/admin" ? "imdram_report" : "imdram_is_owner",
    );
    if (error) throw Error("Այս էջը հասանելի է միայն սեփականատիրոջը։");
    return { data };
  }
  if (path === "/api/me")
    return {
      user: {
        name: String(user.user_metadata?.name || user.email.split("@")[0]),
      },
    };
  if (path === "/api/push") {
    const table = () => client.from("imdram_push");
    const endpoint = input.endpoint;
    const action = input.action;
    const result =
      action === "disable"
        ? await table().delete().eq("endpoint", endpoint)
        : action === "enable"
          ? await table().insert({ endpoint, keys: input.keys })
          : await table()
              .select("endpoint")
              .eq("endpoint", endpoint)
              .maybeSingle();
    if (result.error) throw Error("Չհաջողվեց թարմացնել հիշեցումները։");
    return {
      enabled: action === "enable" || (action === "check" && !!result.data),
    };
  }
  const table = () => client.from("imdram_demo");
  const { data: row, error } = await table()
    .select("payload,revision")
    .eq("owner", owner)
    .maybeSingle();
  if (error) throw error;
  const db =
    path === "/api/demo/reset"
      ? { boxes: [], transactions: [] }
      : (row?.payload ?? { boxes: [], transactions: [] });
  const today = db.date || todayInArmenia();
  const save = async (data = {}) => {
    const query = row
      ? table()
          .update({ payload: db, revision: row.revision + 1 })
          .eq("owner", owner)
          .eq("revision", row.revision)
      : table().insert({ owner, payload: db });
    const result = await query.select("revision").single();
    if (result.error)
      throw Error("Փոփոխությունը չպահպանվեց։ Թարմացրու էջը և կրկին փորձիր։");
    return data;
  };
  if (path === "/api/demo/reset") return save();
  if (path === "/api/state")
    return {
      today,
      boxes: db.boxes.map((b) => boxView(b, today)),
      transactions: db.transactions,
    };
  if (path === "/api/demo/date") {
    if (
      !/^\d{4}-\d\d-\d\d$/.test(input.date) ||
      !Number.isFinite(Date.parse(input.date))
    )
      throw Error("Ստուգիր ամսաթիվը։");
    db.date = input.date;
    return save();
  }
  if (path === "/api/boxes") {
    const box = validateBox(input);
    if (input.sku && phones.some((p) => p.sku === input.sku)) {
      const { data, error } = await client.rpc("imdram_available", {
        product: input.sku,
      });
      if (error) throw Error("Չհաջողվեց ստուգել ապրանքը։ Փորձիր կրկին։");
      if (!data)
        throw Error(
          "Խանութը դադարեցրել է այս ապրանքի համար նոր խնայատուփերի բացումը։",
        );
    }
    db.boxes.unshift({
      ...box,
      sku: phones.find((p) => p.sku === input.sku)?.sku,
      id: db.boxes.length + 1,
      balance: 0,
      start_date: today,
      unlock_date: addMonths(today, box.term),
    });
    return save();
  }
  if (path === "/api/receipt" && db.receipt?.token === input.token)
    return db.receipt;
  if (path === "/api/request") {
    const target = db.boxes.find((b) => b.id === input.id);
    const release = changeRequest(target, input.cancel);
    target.release_at = release;
    if (db.op?.id === input.id) delete db.op;
    return save();
  }
  const start = path === "/api/bank/start";
  const op = start ? input : db.op;
  if (!op || (!start && op.token !== input.token))
    throw Error("Հարցումն այլևս ակտիվ չէ։");
  const box = db.boxes.find((b) => b.id === op.id);
  if (!box || box.closed_at) throw Error("Խնայատուփը հասանելի չէ։");
  const view = boxView(box, today);
  const { kind } = op;
  const deposit = kind === "deposit";
  const amount = deposit ? validateAmount(op.amount) : box.balance;
  if (
    deposit
      ? view.status !== "active" || box.release_at || amount > view.remaining
      : kind === "early-close"
        ? view.available || (box.mode && box.balance)
        : !view.available
  )
    throw Error("Ստուգիր ժամկետը և գումարը։");
  if (
    kind === "purchase" &&
    !phones.some((p) => p.sku === box.sku && p.price === amount)
  )
    throw Error("Գնումն անհասանելի է։");
  if (start) {
    db.op = {
      id: box.id,
      kind,
      amount,
      name: box.name,
      token: crypto.randomUUID(),
    };
    return save(db.op);
  }
  if (path === "/api/bank/view") return op;
  delete db.op;
  if (path === "/api/bank/cancel") return save();
  if (path !== "/api/bank/confirm" || amount !== op.amount)
    throw Error("Գործարքն անհասանելի է։");
  const type = deposit
    ? "deposit"
    : kind === "early-close"
      ? "early_close"
      : "withdrawal";
  if (deposit) box.balance += amount;
  else
    Object.assign(box, {
      closed_at: today,
      closed_reason: kind === "purchase" ? "purchase" : type,
      deposited: amount,
      balance: 0,
    });
  if (amount)
    db.transactions.unshift({
      box_id: box.id,
      type,
      date: today,
      amount,
      name: box.name,
      closed_reason: box.closed_reason,
    });
  if (kind === "purchase") db.receipt = op;
  return save();
}
export async function demoRequest(
  path: string,
  options: { body?: string; method?: string; headers?: unknown } = {},
) {
  try {
    return Response.json(await run(path, JSON.parse(options.body || "{}")));
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
