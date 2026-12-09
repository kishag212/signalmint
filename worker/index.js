const HTML = __INDEX_HTML__;
const CSS = __STYLE_CSS__;
const JUDGE_CSS = __JUDGE_CSS__;
const MONITOR_CSS = __MONITOR_CSS__;
const APP_JS = __APP_JS__;

const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), {
  status,
  headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store",...extra}
});

const page = (body, type) => new Response(body, {
  headers: {
    "content-type": `${type}; charset=utf-8`,
    "cache-control": "public, max-age=300",
    "content-security-policy": "default-src 'self'; img-src 'self' https: data:; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; connect-src 'self'; frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-content-type-options": "nosniff"
  }
});

const numeric = (...values) => {
  for (const value of values) {
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  return null;
};

async function coingecko(path, env, requirePro = false) {
  const key = env.COINGECKO_API_KEY;
  if (requirePro && !key) throw Object.assign(new Error("Analyst API access is not configured yet"), {status:503});
  const base = key ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
  const headers = {accept:"application/json"};
  if (key) headers["x-cg-pro-api-key"] = key;
  const response = await fetch(`${base}${path}`, {headers});
  if (!response.ok) {
    const detail = await response.text().catch(()=>"");
    throw Object.assign(new Error(`CoinGecko returned ${response.status}${detail?`: ${detail.slice(0,120)}`:""}`), {status:response.status});
  }
  return response.json();
}

async function market(env) {
  const query = "/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=30&page=1&sparkline=true&price_change_percentage=24h";
  return coingecko(query, env);
}

async function tokenBrief(address, env) {
  const safe = encodeURIComponent(address);
  const [token, info] = await Promise.all([
    coingecko(`/onchain/networks/solana/tokens/${safe}?include=top_pools`, env, true),
    coingecko(`/onchain/networks/solana/tokens/${safe}/info`, env, true)
  ]);
  const data = token?.data?.attributes || {};
  const meta = info?.data?.attributes || {};
  const price = numeric(data.price_usd, data.base_token_price_usd);
  const change = numeric(data.price_change_percentage?.h24, data.h24_price_change_percentage, 0);
  const cap = numeric(data.market_cap_usd, data.fdv_usd, data.total_supply_price_usd);
  const volume = numeric(data.volume_usd?.h24, data.h24_volume_usd, data.volume_usd, 0);
  const holders = meta.holders || {};
  const start = price && change != null ? price/(1+change/100) : price;
  return {
    id:`solana:${address}`,
    address,
    name:meta.name || data.name || "Solana token",
    symbol:meta.symbol || data.symbol || "TOKEN",
    image:meta.image_url || data.image_url || "",
    current_price:price,
    market_cap:cap,
    total_volume:volume,
    price_change_percentage_24h:change,
    sparkline_in_7d:{price:[start,start,price,price].filter(Number.isFinite)},
    onchain:{
      gt_score:numeric(meta.gt_score, meta.gt_score_details?.score),
      holder_count:numeric(holders.count, meta.holder_count),
      top_10:numeric(holders.distribution_percentage?.top_10, meta.top_10_holder_percentage),
      mint_authority:meta.mint_authority ?? null,
      freeze_authority:meta.freeze_authority ?? null
    }
  };
}

async function cached(request, ttl, producer) {
  const value = await producer();
  return json(value, 200, {"cache-control":`public, max-age=${ttl}`});
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      if (url.pathname === "/api/market") return cached(request, 60, ()=>market(env));
      if (url.pathname === "/api/token-brief") {
        const address = url.searchParams.get("address") || "";
        if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) return json({error:"Enter a valid Solana contract address"}, 400);
        return cached(request, 60, ()=>tokenBrief(address, env));
      }
      if (url.pathname === "/" || url.pathname === "/index.html") return page(HTML, "text/html");
      if (url.pathname === "/style.css") return page(CSS, "text/css");
      if (url.pathname === "/judge.css") return page(JUDGE_CSS, "text/css");
      if (url.pathname === "/monitor.css") return page(MONITOR_CSS, "text/css");
      if (url.pathname === "/app.js") return page(APP_JS, "application/javascript");
      return new Response("Not found", {status:404});
    } catch (error) {
      return json({error:error.message || "Request failed"}, error.status || 502);
    }
  }
};
