import { NextResponse } from "next/server";
import { callBackend } from "@/lib/api/backend";

const ID_PATTERN = /^[0-9a-f-]{36}$/i;

/** Forwards a rating. The backend checks that the reply belongs to the caller. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ID_PATTERN.test(id)) {
    return NextResponse.json({ message: "not_found" }, { status: 404 });
  }
  try {
    const response = await callBackend(`/chat/messages/${id}/rating`, {
      method: "PUT",
      body: await request.text(),
      authenticated: true,
    });
    return new NextResponse(null, { status: response.status });
  } catch {
    return NextResponse.json({ message: "unavailable" }, { status: 502 });
  }
}
