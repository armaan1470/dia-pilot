import { proxyToBackend } from "@/lib/api/backend";

export async function GET() {
  return proxyToBackend("/articles");
}
