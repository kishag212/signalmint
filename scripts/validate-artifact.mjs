import {pathToFileURL} from "node:url";
import {resolve} from "node:path";

globalThis.caches = {default:{match:async()=>null,put:async()=>{}}};
const worker = (await import(pathToFileURL(resolve("dist/server/index.js")))).default;
if (!worker || typeof worker.fetch !== "function") throw new Error("Worker fetch handler missing");
const home = await worker.fetch(new Request("https://example.test/"),{});
if (home.status !== 200 || !(await home.text()).includes("SignalMint")) throw new Error("Home response invalid");
const missing = await worker.fetch(new Request("https://example.test/api/token-brief?address=bad"),{});
if (missing.status !== 400) throw new Error("Token address validation missing");
console.log("SignalMint Worker artifact valid");
