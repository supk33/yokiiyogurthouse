import "server-only";

// Delivery platforms (LINE MAN and Wongnai are the same service) shown in the LINE "สั่งเดลิเวอรี" card.
// Leave `url` empty to hide a platform until its link is ready.
const PLATFORMS = [
  { name: "LINE MAN / Wongnai", color: "#06C755", url: "https://wongn.ai/22AXMh" },
  // Hidden until Grab approves the store; restore url: "https://r.grab.com/o/kEU0K01x"
  { name: "Grab", color: "#00B14F", url: "" },
  { name: "Shopee Food", color: "#EE4D2D", url: "https://spf.shopee.co.th/1LhtmQtPxu" },
];

// Text sent by the rich menu button (see scripts/line-richmenu/menu.json).
export const DELIVERY_TRIGGERS = ["สั่งเดลิเวอรี", "สั่งเดลิเวอรี่"];

export function deliveryFlexMessage() {
  const platforms = PLATFORMS.filter((p) => p.url);
  if (!platforms.length) return null;
  return {
    type: "flex",
    altText: "สั่งเดลิเวอรี Yokii ผ่านแอปที่คุณสะดวก",
    contents: {
      type: "bubble",
      body: {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        contents: [
          { type: "text", text: "สั่งเดลิเวอรี", weight: "bold", size: "xl", color: "#0090E0" },
          { type: "text", text: "เลือกแอปที่ต้องการสั่งได้เลย", size: "sm", color: "#666666", wrap: true },
        ],
      },
      footer: {
        type: "box",
        layout: "vertical",
        spacing: "sm",
        contents: platforms.map((p) => ({
          type: "button",
          style: "primary",
          color: p.color,
          height: "sm",
          action: { type: "uri", label: p.name, uri: p.url },
        })),
      },
    },
  };
}
