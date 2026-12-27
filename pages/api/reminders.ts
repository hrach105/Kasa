import type { NextApiRequest, NextApiResponse } from "next";
import * as push from "web-push";
import { url, key } from "../../public/cloud-config.js";
import { publicKey } from "../../public/push-key.js";
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || req.headers.authorization !== "Bearer " + secret)
    return res.status(401).end();
  res.setHeader("Cache-Control", "no-store");
  push.setVapidDetails(
    "https://kasa-ten-lovat.vercel.app",
    publicKey,
    process.env.PUSH_PRIVATE?.trim(),
  );
  async function rpc(action: string, device?: string) {
    const r = await fetch(url + "/rest/v1/rpc/imdram_reminders", {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ secret, action, device }),
    });
    if (!r.ok) throw Error("Reminder query failed");
    return r.json();
  }
  if (req.query.check === "1") {
    await rpc("health");
    return res.json({ ready: true });
  }
  const list = await rpc("claim");
  let sent = 0;
  for (let i = 0; i < list.length; i += 15)
    await Promise.all(
      list.slice(i, i + 15).map(async (sub) => {
        try {
          const u = new URL(sub.endpoint);
          if (
            u.protocol !== "https:" ||
            u.port ||
            u.username ||
            u.password ||
            !/^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(
              u.hostname,
            )
          )
            return rpc("remove", sub.endpoint);
          await push.sendNotification(sub, "weekly", {
            TTL: 36000,
            timeout: 7000,
          });
          sent++;
        } catch (e) {
          await rpc(
            [404, 410].includes(e.statusCode) ? "remove" : "retry",
            sub.endpoint,
          );
        }
      }),
    );
  res.json({ sent });
}
