import "server-only";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const DEFAULT_API_URL = "http://127.0.0.1:3002";

export interface BackendRequest {
  method?: string;
  /** JSON string, sent as is. */
  body?: string;
  /** Sends the signed-in user's access token. The backend verifies it and checks the role. */
  authenticated?: boolean;
}

/** Calls the DiaPilot backend from a route handler. Throws when it can't be reached. */
export async function callBackend(
  path: string,
  { method = "GET", body, authenticated = false }: BackendRequest = {},
): Promise<Response> {
  const headers = new Headers();
  if (body !== undefined) headers.set("Content-Type", "application/json");
  if (authenticated) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getSession();
    if (data.session) headers.set("Authorization", `Bearer ${data.session.access_token}`);
  }
  const apiUrl = (process.env.DIAPILOT_API_URL ?? DEFAULT_API_URL).replace(/\/+$/, "");
  return fetch(apiUrl + path, { method, headers, body, cache: "no-store" });
}

/** Calls the backend and passes its JSON answer and status through to the browser. */
export async function proxyToBackend(path: string, request?: BackendRequest): Promise<NextResponse> {
  try {
    const response = await callBackend(path, request);
    if (response.status === 204) return new NextResponse(null, { status: 204 });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ message: "unavailable" }, { status: 502 });
  }
}
