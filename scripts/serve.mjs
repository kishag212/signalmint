import {createServer} from "node:http";
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";

const port = Number(process.env.PORT || 4173);
const workerPath = resolve("dist/server/index.js");
const worker = (await import(pathToFileURL(workerPath))).default;
const env = {COINGECKO_API_KEY: process.env.COINGECKO_API_KEY};

const server = createServer(async (request, response) => {
  try {
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = chunks.length ? Buffer.concat(chunks) : undefined;
    const url = new URL(request.url || "/", `http://${request.headers.host || `localhost:${port}`}`);
    const webRequest = new Request(url, {
      method: request.method,
      headers: request.headers,
      body: request.method === "GET" || request.method === "HEAD" ? undefined : body
    });
    const result = await worker.fetch(webRequest, env);
    response.writeHead(result.status, Object.fromEntries(result.headers));
    response.end(Buffer.from(await result.arrayBuffer()));
  } catch (error) {
    response.writeHead(500, {"content-type":"application/json"});
    response.end(JSON.stringify({error:error.message || "Local server failed"}));
  }
});

server.listen(port, () => {
  console.log(`SignalMint running at http://localhost:${port}`);
});
