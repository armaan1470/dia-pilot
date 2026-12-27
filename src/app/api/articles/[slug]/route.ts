import { proxyToBackend } from "@/lib/api/backend";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;
  return proxyToBackend(`/articles/${encodeURIComponent(slug)}`);
}
