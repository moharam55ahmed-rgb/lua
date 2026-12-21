import http from "node:http";
import { cache } from "react";
import { API_BASE_URL } from "@/lib/api";
import type { BootstrapPayload } from "@/types";

function fetchViaUpstreamHttp(): Promise<Partial<BootstrapPayload> | null> {
  const hostname = process.env.LARAVEL_UPSTREAM_HOST || "209.42.18.27";
  const port = parseInt(process.env.LARAVEL_UPSTREAM_PORT || "80", 10);
  const vhost = process.env.LARAVEL_VHOST || "api.lua.sa";

  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname,
        port,
        path: "/api/v1/bootstrap",
        method: "GET",
        headers: {
          Host: vhost,
          Accept: "application/json",
          "X-Forwarded-Proto": "https",
        },
        timeout: 2500,
      },
      (res) => {
        if (!res.statusCode || res.statusCode < 200 || res.statusCode >= 300) {
          res.resume();
          resolve(null);
          return;
        }
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => chunks.push(chunk));
        res.on("end", () => {
          try {
            const parsed = JSON.parse(
              Buffer.concat(chunks).toString("utf8")
            ) as Partial<BootstrapPayload>;
            resolve(
              parsed && Array.isArray(parsed.vehicles) ? parsed : null
            );
          } catch {
            resolve(null);
          }
        });
      }
    );

    req.on("timeout", () => {
      req.destroy();
      resolve(null);
    });
    req.on("error", () => resolve(null));
    req.end();
  });
}

export const getServerBootstrap = cache(
  async (): Promise<Partial<BootstrapPayload> | null> => {
    const useUpstream =
      Boolean(process.env.LARAVEL_UPSTREAM_HOST) ||
      API_BASE_URL.includes("lua.sa");

    if (useUpstream) {
      return fetchViaUpstreamHttp();
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${API_BASE_URL}/bootstrap`, {
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timer);
      if (res.ok) {
        const parsed = (await res.json()) as Partial<BootstrapPayload>;
        return parsed && Array.isArray(parsed.vehicles) ? parsed : null;
      }
    } catch {
      // Graceful fallback when Laravel isn't reachable during local build
    }
    return null;
  }
);
