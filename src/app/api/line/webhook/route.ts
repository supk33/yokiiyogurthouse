import { createHmac, timingSafeEqual } from "node:crypto";
import { DELIVERY_TRIGGERS, deliveryFlexMessage } from "@/lib/line-delivery";

type LineEvent = {
  type: string;
  replyToken?: string;
  message?: { type: string; text?: string };
};

function validSignature(body: string, signature: string | null) {
  const secret = process.env.LINE_CHANNEL_SECRET;
  if (!secret || !signature) return false;
  const expected = createHmac("sha256", secret).update(body).digest();
  const given = Buffer.from(signature, "base64");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

async function reply(replyToken: string, messages: object[]) {
  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${process.env.LINE_CHANNEL_ACCESS_TOKEN}`,
    },
    body: JSON.stringify({ replyToken, messages }),
  });
  if (!res.ok) console.error("[line] reply failed", res.status, await res.text());
}

export async function POST(request: Request) {
  // Raw body is required for signature verification.
  const body = await request.text();
  if (!validSignature(body, request.headers.get("x-line-signature"))) {
    return new Response("invalid signature", { status: 401 });
  }

  const { events = [] } = JSON.parse(body) as { events?: LineEvent[] };
  for (const ev of events) {
    if (ev.type !== "message" || ev.message?.type !== "text" || !ev.replyToken) continue;
    if (DELIVERY_TRIGGERS.includes(ev.message.text?.trim() ?? "")) {
      const flex = deliveryFlexMessage();
      if (flex) await reply(ev.replyToken, [flex]);
    }
  }
  return new Response("ok");
}
