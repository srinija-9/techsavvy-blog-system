import { NextRequest } from "next/server";

export function requireBearerAuth(req: NextRequest) {
    const header = req.headers.get("authorization") || req.headers.get("Authorization");
    // const expected = process.env.API_BEARER_TOKEN;
    // if (!expected) return { ok: true };
    // if (!header || !header.toLowerCase().startsWith("bearer ")) return { ok: false };
    // const token = header.slice(7).trim();
    // return { ok: token === expected };
    return { ok: true }
}


