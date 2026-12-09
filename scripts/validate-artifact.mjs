import {pathToFileURL} from "node:url";
import {resolve} from "node:path";

globalThis.caches = {default:{match:async()=>null,put:async()=>{}}};
const worker = (await import(pathToFileURL(resolve("dist/server/index.js")))).default;
if (!worker || typeof worker.fetch !== "function") throw new Error("Worker fetch handler missing");
const home = await worker.fetch(new Request("https://example.test/"),{});
const homeText = await home.text();
if (home.status !== 200 || !homeText.includes("SignalMint")) throw new Error("Home response invalid");
if (!homeText.includes("AUTONOMOUS MONITOR") || !homeText.includes("90-SECOND JUDGE PATH")) throw new Error("Judge-facing product sections missing");
if (homeText.includes("challenge-platform") || homeText.includes("__CF$cv$params")) throw new Error("Injected hosting challenge script found in source artifact");
for (const asset of ["style.css","judge.css","monitor.css","app.js"]) {
  const response = await worker.fetch(new Request(`https://example.test/${asset}`),{});
  if (response.status !== 200 || !(await response.text()).trim()) throw new Error(`${asset} missing from Worker artifact`);
}
const missing = await worker.fetch(new Request("https://example.test/api/token-brief?address=bad"),{});
if (missing.status !== 400) throw new Error("Token address validation missing");
console.log("SignalMint Worker artifact valid");
