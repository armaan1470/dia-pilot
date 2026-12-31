import { ApiError } from "@/lib/api/services";
import type { AdminApi } from "@/lib/api/admin";
import type { SafetyRule } from "@/lib/admin/safety";
import type { AdminArticle, AdminService, ContentFilters } from "@/lib/admin/types";

/** Backend errors carry a code as `message`; field validation errors carry a list instead. */
async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const message = (body as { message?: unknown } | null)?.message;
  if (Array.isArray(message)) return new ApiError("validation", response.status);
  return new ApiError(typeof message === "string" ? message : "unavailable", response.status);
}

async function request<T>(path: string, method = "GET", body?: object): Promise<T> {
  const response = await fetch(`/api/admin/${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) throw await toApiError(response);
  return response.status === 204 ? (undefined as T) : response.json();
}

function toQuery({ search, status }: ContentFilters): string {
  const params = new URLSearchParams();
  if (search?.trim()) params.set("search", search.trim());
  if (status && status !== "all") params.set("status", status);
  const query = params.toString();
  return query && `?${query}`;
}

function contentApi<Item, Input extends object>(collection: "services" | "articles" | "safety-rules") {
  return {
    list: (filters: ContentFilters = {}) => request<Item[]>(collection + toQuery(filters)),
    get: (id: string) => request<Item>(`${collection}/${id}`),
    create: (input: Input) => request<Item>(collection, "POST", input),
    update: (id: string, input: Input) => request<Item>(`${collection}/${id}`, "PUT", input),
    transition: (id: string, action: string, note?: string) =>
      request<Item>(`${collection}/${id}/transitions`, "POST", { action, note: note || undefined }),
  };
}

const services = contentApi<AdminService, object>("services");
const articles = contentApi<AdminArticle, object>("articles");
const safetyRules = contentApi<SafetyRule, object>("safety-rules");

/** Admin API backed by the DiaPilot backend, through /api/admin. */
export const httpAdminApi: AdminApi = {
  fetchContentCounts: () => request("counts"),
  fetchAdminServices: services.list,
  fetchAdminService: services.get,
  createAdminService: services.create,
  updateAdminService: services.update,
  transitionAdminService: services.transition,
  fetchAdminArticles: articles.list,
  fetchAdminArticle: articles.get,
  createAdminArticle: articles.create,
  updateAdminArticle: articles.update,
  transitionAdminArticle: articles.transition,
  fetchSafetyRules: safetyRules.list,
  fetchSafetyRule: safetyRules.get,
  createSafetyRule: safetyRules.create,
  updateSafetyRule: safetyRules.update,
  transitionSafetyRule: safetyRules.transition,
  testSafetyMessage: (message, includeDrafts) =>
    request("safety-rules/test", "POST", { message, includeDrafts }),
  fetchAnalytics: (days) => request(`analytics?days=${days}`),
  fetchHighRiskCases: (days) => request(`analytics/high-risk?days=${days}`),
  fetchMe: () => request("me"),
  changeOwnPassword: (input) => request("me/password", "PUT", input),
  fetchStaff: () => request("staff"),
  fetchStaffHistory: () => request("staff/history"),
  addStaff: (input) => request("staff", "POST", input),
  changeStaffRole: (id, role) => request(`staff/${id}/role`, "PUT", { role }),
  resetStaffPassword: (id) => request(`staff/${id}/reset-password`, "POST"),
  removeStaff: (id) => request(`staff/${id}`, "DELETE"),
  restoreStaff: (id, role) => request(`staff/${id}/restore`, "POST", { role }),
};
