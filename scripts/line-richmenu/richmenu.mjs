// LINE rich menu manager. Usage: node --env-file=.env.local scripts/line-richmenu/richmenu.mjs <command> [args]
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));
const token = process.env.LINE_CHANNEL_ACCESS_TOKEN;
if (!token) {
  console.error("Missing LINE_CHANNEL_ACCESS_TOKEN (put it in .env.local)");
  process.exit(1);
}

const API = "https://api.line.me/v2/bot";
const DATA = "https://api-data.line.me/v2/bot";
const auth = { Authorization: `Bearer ${token}` };

async function call(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { ...auth, ...init.headers } });
  const text = await res.text();
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${text}`);
  return text ? JSON.parse(text) : {};
}

const commands = {
  // list all rich menus + which one is default
  async list() {
    const { richmenus } = await call(`${API}/richmenu/list`);
    let def = null;
    try { def = (await call(`${API}/user/all/richmenu`)).richMenuId; } catch {}
    for (const m of richmenus) {
      console.log(`${m.richMenuId === def ? "* " : "  "}${m.richMenuId}  ${m.name}  ${m.size.width}x${m.size.height}`);
    }
    if (!richmenus.length) console.log("(no rich menus)");
  },
  // create from menu.json (or given file); prints richMenuId
  async create(file = path.join(dir, "menu.json")) {
    const body = await readFile(file, "utf8");
    const r = await call(`${API}/richmenu`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    console.log("created:", r.richMenuId);
  },
  // upload image to a rich menu
  async upload(id, img = path.join(dir, "Yokii_RichMenu_2500x1686_311026.jpg")) {
    if (!id) throw new Error("usage: upload <richMenuId> [image]");
    const type = img.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg";
    await call(`${DATA}/richmenu/${id}/content`, {
      method: "POST",
      headers: { "Content-Type": type },
      body: await readFile(img),
    });
    console.log("uploaded", img);
  },
  // set as default for all users
  async default(id) {
    if (!id) throw new Error("usage: default <richMenuId>");
    await call(`${API}/user/all/richmenu/${id}`, { method: "POST" });
    console.log("default set:", id);
  },
  async unsetdefault() {
    await call(`${API}/user/all/richmenu`, { method: "DELETE" });
    console.log("default cleared");
  },
  async delete(id) {
    if (!id) throw new Error("usage: delete <richMenuId>");
    await call(`${API}/richmenu/${id}`, { method: "DELETE" });
    console.log("deleted:", id);
  },
};

const [cmd, ...args] = process.argv.slice(2);
if (!commands[cmd]) {
  console.error(`commands: ${Object.keys(commands).join(", ")}`);
  process.exit(1);
}
commands[cmd](...args).catch((e) => {
  console.error(e.message);
  process.exit(1);
});
