import {readFile, rename, writeFile} from "node:fs/promises";
import {fetchSheet, rebuild} from "./feed.mjs";

const path = new URL("../consumo.csv", import.meta.url);
const pending = new URL("../consumo.csv.tmp", import.meta.url);
const url = process.env.AROMOS_CSV_URL?.trim();
try {
  const input = process.argv[2];
  if (!input && !url) throw Error("Configura el secreto AROMOS_CSV_URL");
  const csv = input ? rebuild(await readFile(input, "utf8")) : await fetchSheet(url);
  await writeFile(pending, csv, "utf8");
  await rename(pending, path);
  console.log("CSV validado y guardado; 45 parcelas.");
} catch (error) {
  console.error(url ? "La actualización falló; se conserva el CSV anterior." : error.message);
  process.exitCode = 1;
}
