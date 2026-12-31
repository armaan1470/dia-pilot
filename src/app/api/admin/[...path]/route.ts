import { NextResponse } from "next/server";
import { proxyToBackend } from "@/lib/api/backend";

interface RouteContext {
  params: Promise<{ path: string[] }>;
}

// Plain names and IDs only, so a request can't climb out of /admin on the backend.
const SEGMENT_PATTERN = /^[A-Za-z0-9-]+$/;

/** Forwards admin requests with the user's token. The backend decides what the user may do. */
async function forward(request: Request, { params }: RouteContext) {
  const { path } = await params;
  if (!path.every((segment) => SEGMENT_PATTERN.test(segment))) {
    return NextResponse.json({ message: "not_found" }, { status: 404 });
  }
  return proxyToBackend(`/admin/${path.join("/")}${new URL(request.url).search}`, {
    method: request.method,
    body: request.method === "GET" ? undefined : await request.text(),
    authenticated: true,
  });
}

export { forward as GET, forward as POST, forward as PUT, forward as DELETE };
