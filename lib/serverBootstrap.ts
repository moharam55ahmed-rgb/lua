import http from "node:http";
import { cache } from "react";
import { API_BASE_URL } from "@/lib/api";
import type { BootstrapPayload, Vehicle } from "@/types";

function fetchUpstreamJson<T>(path: string): Promise<T | null> {
  const hostname = process.env.LARAVEL_UPSTREAM_HOST || "209.42.18.27";
  const port = parseInt(process.env.LARAVEL_UPSTREAM_PORT || "80", 10);
  const vhost = process.env.LARAVEL_VHOST || "api.lua.sa";

  return new Promise((resolve) => {
    const req = http.request(
      {
        hostname,
        port,
        path,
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
            ) as T;
            resolve(parsed ?? null);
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

function isUseUpstream(): boolean {
  return (
    Boolean(process.env.LARAVEL_UPSTREAM_HOST) ||
    API_BASE_URL.includes("lua.sa")
  );
}

export const getServerBootstrap = cache(
  async (): Promise<Partial<BootstrapPayload> | null> => {
    if (isUseUpstream()) {
      const parsed = await fetchUpstreamJson<Partial<BootstrapPayload>>(
        "/api/v1/bootstrap"
      );
      return parsed && Array.isArray(parsed.vehicles) ? parsed : null;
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

export const getServerVehicle = cache(
  async (
    slug: string
  ): Promise<{ vehicle: Vehicle | null; related: Vehicle[] }> => {
    const bootstrap = await getServerBootstrap();
    if (bootstrap?.vehicles && Array.isArray(bootstrap.vehicles)) {
      const match = bootstrap.vehicles.find((v) => v.slug === slug);
      if (match) {
        const sameCat = bootstrap.vehicles.filter(
          (v) => v.slug !== match.slug && v.category === match.category
        );
        const others = bootstrap.vehicles.filter(
          (v) => v.slug !== match.slug && v.category !== match.category
        );
        return {
          vehicle: match,
          related: [...sameCat, ...others].slice(0, 3),
        };
      }
    }

    const encodedSlug = encodeURIComponent(slug);
    if (isUseUpstream()) {
      const parsed = await fetchUpstreamJson<{
        vehicle?: Vehicle;
        related?: Vehicle[];
      }>(`/api/v1/vehicles/${encodedSlug}`);
      if (parsed?.vehicle) {
        return {
          vehicle: parsed.vehicle,
          related: Array.isArray(parsed.related) ? parsed.related : [],
        };
      }
      return { vehicle: null, related: [] };
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`${API_BASE_URL}/vehicles/${encodedSlug}`, {
        signal: controller.signal,
        cache: "no-store",
      });
      clearTimeout(timer);
      if (res.ok) {
        const json = (await res.json()) as {
          vehicle?: Vehicle;
          related?: Vehicle[];
        };
        if (json.vehicle) {
          return {
            vehicle: json.vehicle,
            related: Array.isArray(json.related) ? json.related : [],
          };
        }
      }
    } catch {
      // Fallback handled by caller
    }

    return { vehicle: null, related: [] };
  }
);
