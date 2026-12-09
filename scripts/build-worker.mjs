import {readFile, mkdir, writeFile, rm} from "node:fs/promises";
import {resolve} from "node:path";

const root = resolve(import.meta.dirname, "..");
const [template, html, css, judgeCss, monitorCss, app, hosting] = await Promise.all([
  readFile(resolve(root,"worker/index.js"),"utf8"),
  readFile(resolve(root,"dist/index.html"),"utf8"),
  readFile(resolve(root,"dist/style.css"),"utf8"),
  readFile(resolve(root,"dist/judge.css"),"utf8"),
  readFile(resolve(root,"dist/monitor.css"),"utf8"),
  readFile(resolve(root,"dist/app.js"),"utf8"),
  readFile(resolve(root,".openai/hosting.json"),"utf8")
]);
const built = template
  .replace("__INDEX_HTML__",JSON.stringify(html))
  .replace("__STYLE_CSS__",JSON.stringify(css))
  .replace("__JUDGE_CSS__",JSON.stringify(judgeCss))
  .replace("__MONITOR_CSS__",JSON.stringify(monitorCss))
  .replace("__APP_JS__",JSON.stringify(app));
await rm(resolve(root,"dist/server"),{recursive:true,force:true});
await mkdir(resolve(root,"dist/server"),{recursive:true});
await mkdir(resolve(root,"dist/.openai"),{recursive:true});
await writeFile(resolve(root,"dist/server/index.js"),built);
await writeFile(resolve(root,"dist/.openai/hosting.json"),hosting);
