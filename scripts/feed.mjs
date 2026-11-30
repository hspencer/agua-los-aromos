const months = /^(ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic) 20\d{2}$/;
const sheetErrors = new Set(["#VALUE!", "#N/A", "#DIV/0!", "#REF!", "#ERROR!", "#NUM!", "#NAME?", "#NULL!"]);
const limit = 300000;

function parseCSV(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') { field += c; i++; }
      else quoted = !quoted;
    } else if (!quoted && (c === "," || c === "\n")) {
      row.push(field.trim()); field = "";
      if (c === "\n") { if (row.some(Boolean)) rows.push(row); row = []; }
    } else if (c !== "\r") field += c;
  }
  if (quoted) throw Error("CSV incompleto");
  row.push(field.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

export function rebuild(text) {
  const rows = parseCSV(text.replace(/^\uFEFF/, ""));
  const head = rows.shift();
  if (rows.length !== 45 || head?.[0] !== "Parcela") throw Error("Formato o recuento de parcelas inesperado");
  const cols = head.flatMap((month, i) => i > 0 && month ? [[i, month]] : []);
  const labels = cols.map(([, label]) => label);
  if (!labels.length || new Set(labels).size !== labels.length || !labels.every(label => months.test(label))) {
    throw Error("Meses inválidos");
  }
  const ids = new Set();
  const output = [["Parcela", ...labels]];
  for (const row of rows) {
    const p = Number(row[0]);
    if (!/^\d+$/.test(row[0]) || !Number.isInteger(p) || p < 1 || p > 45 || ids.has(p)) throw Error("Parcela inválida");
    ids.add(p);
    const vals = cols.map(([i, month]) => {
      const v = row[i] ?? "";
      if (!v || sheetErrors.has(v) || (p === 21 && month === "jun 2022")) return "";
      if (!/^\d+(?:\.\d+)?$/.test(v) || Number(v) > 10000000) throw Error("Consumo inválido");
      return v;
    });
    output.push([p, ...vals]);
  }
  return output.map(row => row.join(",")).join("\n") + "\n";
}

export async function fetchSheet(source) {
  const url = new URL(source);
  if (url.origin !== "https://docs.google.com" || !/^\/spreadsheets\/d\/[^/]+\/export$/.test(url.pathname) ||
      url.searchParams.get("format") !== "csv" || !/^\d+$/.test(url.searchParams.get("gid") ?? "") ||
      url.username || url.password) throw Error("Fuente CSV de Google Sheets inválida");
  const res = await fetch(url, {
    headers: {Accept: "text/csv", "Cache-Control": "no-cache"},
    signal: AbortSignal.timeout(25000)
  });
  if (!res.ok || !res.body) throw Error("CSV no disponible");
  const bytes = [];
  let size = 0;
  for await (const chunk of res.body) {
    size += chunk.byteLength;
    if (size > limit) throw Error("CSV demasiado grande");
    bytes.push(chunk);
  }
  return rebuild(new TextDecoder("utf-8", {fatal: true}).decode(Buffer.concat(bytes)));
}
