import { NextResponse } from "next/server";
import type { HttpResponse } from "@/adapters/http/errorResponse";

export function toNextResponse({ status, body }: HttpResponse): NextResponse {
  if (body === undefined) return new NextResponse(null, { status });
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export const readJson = (request: Request): Promise<unknown> => request.json().catch(() => null);
