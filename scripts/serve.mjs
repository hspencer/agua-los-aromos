import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {fetchSheet} from "./feed.mjs";

const root = new URL("../", import.meta.url);
const files = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
  ["/fonts/ibm-plex-sans-latin.woff2", ["fonts/ibm-plex-sans-latin.woff2", "font/woff2"]]
]);
let last, inFlight;
async function csv() {
  if (last && Date.now() - Date.parse(last.checked) < 20000) return last;
  if (!inFlight) inFlight = (async () => {
    const url = (await readFile(new URL("source.local.txt", root), "utf8")).trim();
    const body = await fetchSheet(url);
    return last = {body, checked: new Date().toISOString()};
  })().finally(() => { inFlight = undefined; });
  return inFlight;
}

createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    let body, type, checked;
    if (path === "/consumo.csv") {
      ({body, checked} = await csv());
      type = "text/csv; charset=utf-8";
    } else if (files.has(path)) {
      const [file, contentType] = files.get(path);
      body = await readFile(new URL(file, root));
      type = contentType;
    } else { res.writeHead(404).end(); return; }
    res.writeHead(200, {"Content-Type": type, "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff", ...(checked ? {"X-Checked-At": checked} : {})}).end(body);
  } catch {
    res.writeHead(503).end("No se pudo consultar la planilla; intenta de nuevo.");
  }
}).listen(8765, "127.0.0.1", () => console.log("Abre http://127.0.0.1:8765"));
