const http = require("http");
const { parse } = require("url");
const next = require("next");

const port = parseInt(process.env.PORT || "3000", 10);
const hostname = "0.0.0.0";
const laravelHost = process.env.LARAVEL_UPSTREAM_HOST || "209.42.18.27";
const laravelPort = parseInt(process.env.LARAVEL_UPSTREAM_PORT || "80", 10);
const laravelVhost = process.env.LARAVEL_VHOST || "api.lua.sa";

const app = next({ dev: false, hostname, port });
const handle = app.getRequestHandler();

function shouldProxyToLaravel(pathname) {
  return (
    pathname === "/api" ||
    pathname.startsWith("/api/") ||
    pathname.startsWith("/storage/") ||
    pathname.startsWith("/sanctum/")
  );
}

function proxyToLaravel(req, res) {
  const headers = { ...req.headers };
  const clientHost = req.headers.host || "lua.sa";
  headers.host = laravelVhost;
  headers["x-forwarded-host"] = clientHost;
  headers["x-forwarded-proto"] = "https";
  headers["x-forwarded-for"] =
    req.headers["x-forwarded-for"] || req.socket.remoteAddress || "";

  const upstreamReq = http.request(
    {
      hostname: laravelHost,
      port: laravelPort,
      path: req.url,
      method: req.method,
      headers,
    },
    (upstreamRes) => {
      res.writeHead(upstreamRes.statusCode || 502, upstreamRes.headers);
      upstreamRes.pipe(res, { end: true });
    }
  );

  upstreamReq.on("error", (err) => {
    console.error("Laravel proxy error:", err.message);
    if (!res.headersSent) {
      res.writeHead(502, { "Content-Type": "application/json" });
    }
    res.end(JSON.stringify({ error: "Upstream API unavailable" }));
  });

  req.pipe(upstreamReq, { end: true });
}

app
  .prepare()
  .then(() => {
    http
      .createServer((req, res) => {
        try {
          const parsedUrl = parse(req.url || "/", true);
          if (shouldProxyToLaravel(parsedUrl.pathname || "/")) {
            proxyToLaravel(req, res);
            return;
          }
          handle(req, res, parsedUrl);
        } catch (err) {
          console.error("Request handling error:", err);
          if (!res.headersSent) {
            res.statusCode = 500;
          }
          res.end("Internal Server Error");
        }
      })
      .listen(port, hostname, () => {
        console.log(`> LUA frontend + API proxy ready on http://${hostname}:${port}`);
      });
  })
  .catch((err) => {
    console.error("Failed to start Next.js server:", err);
    process.exit(1);
  });
