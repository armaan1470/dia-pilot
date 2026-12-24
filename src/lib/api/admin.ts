// Admin content API adapter (plan WS2).
//
// Backed by browser-local mock data until the backend admin endpoints exist. Each function
// mirrors the planned REST call so the swap is local to this file:
//   GET    /admin/counts
//   GET    /admin/{services|articles}?search=&status=
//   GET    /admin/{services|articles}/:id
//   POST   /admin/{services|articles}
//   PATCH  /admin/{services|articles}/:id
//   POST   /admin/{services|articles}/:id/transitions   { action, note }
//   GET    /admin/users?search=
//   PUT    /admin/users/:id/role                        { role }
// The backend derives the acting user from the JWT; the mock reads it from the mock session.
// Permission checks below mirror what the backend must enforce (plan D2).

import { ApiError } from "@/lib/api/services";
import { getMockActor } from "@/lib/admin/mock-session";
import {
  canEditContent,
  canPerform,
  canTransition,
  nextStatus,
  PERMISSIONS,
  publishedVersion,
} from "@/lib/admin/workflow";
import {
  CONTENT_STATUSES,
  type AdminArticle,
  type AdminService,
  type AdminUser,
  type ArticleInput,
  type ContentCounts,
  type ContentStatus,
  type ServiceInput,
  type WorkflowAction,
} from "@/lib/admin/types";
import type { AppRole } from "@/lib/auth/roles";
import { seedArticles, seedServices, seedUsers } from "@/lib/mocks/admin";

/** Error codes returned as `ApiError.message`; the UI translates them (admin.errors.*). */
export type AdminErrorCode =
  | "not_found"
  | "forbidden"
  | "invalid_transition"
  | "slug_taken"
  | "self_role_change";

export interface ContentFilters {
  search?: string;
  status?: ContentStatus | "all";
}

interface MockDb {
  services: AdminService[];
  articles: AdminArticle[];
  users: AdminUser[];
}

const STORAGE_KEY = "diapilot.admin-mock-db.v1";
const MOCK_LATENCY_MS = 250;

let db: MockDb | null = null;

function getDb(): MockDb {
  if (db) return db;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) db = JSON.parse(raw) as MockDb;
  } catch {
    db = null;
  }
  db ??= structuredClone({ services: seedServices, articles: seedArticles, users: seedUsers });
  return db;
}

function persist() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Storage unavailable (private mode): changes last until reload.
  }
}

/** Restores the mock database to its seed data. */
export function resetMockAdminData() {
  db = structuredClone({ services: seedServices, articles: seedArticles, users: seedUsers });
  persist();
}

function fail(code: AdminErrorCode, status: number): never {
  throw new ApiError(code, status);
}

async function respond<T>(work: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
  return structuredClone(work());
}

type ContentRecord = AdminService | AdminArticle;
type CollectionKey = "services" | "articles";

function matches(record: ContentRecord, search: string): boolean {
  const haystack =
    "nameEn" in record
      ? [record.slug, record.nameEn, record.nameAr]
      : [record.slug, record.titleEn, record.titleAr];
  return haystack.some((value) => value.toLowerCase().includes(search));
}

function listCollection<T extends ContentRecord>(key: CollectionKey, filters: ContentFilters) {
  const search = filters.search?.trim().toLowerCase() ?? "";
  return (getDb()[key] as T[])
    .filter((record) => !filters.status || filters.status === "all" || record.approvalStatus === filters.status)
    .filter((record) => !search || matches(record, search))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

function findRecord<T extends ContentRecord>(key: CollectionKey, id: string): T {
  const record = (getDb()[key] as T[]).find((item) => item.id === id);
  return record ?? fail("not_found", 404);
}

function assertUniqueSlug(key: CollectionKey, slug: string, exceptId?: string) {
  const taken = (getDb()[key] as ContentRecord[]).some(
    (item) => item.slug === slug && item.id !== exceptId,
  );
  if (taken) fail("slug_taken", 409);
}

function createRecord<T extends ContentRecord>(key: CollectionKey, input: Partial<T>, idPrefix: string): T {
  const actor = getMockActor();
  if (!PERMISSIONS[actor.role].createContent) fail("forbidden", 403);
  assertUniqueSlug(key, input.slug as string);

  const now = new Date().toISOString();
  const record = {
    ...input,
    id: `${idPrefix}-${crypto.randomUUID().slice(0, 8)}`,
    approvalStatus: "draft",
    version: "1.0",
    reviewedBy: null,
    reviewedAt: null,
    reviewNote: null,
    publishedAt: null,
    updatedAt: now,
    updatedBy: actor.userId,
  } as T;
  (getDb()[key] as T[]).push(record);
  persist();
  return record;
}

function updateRecord<T extends ContentRecord>(key: CollectionKey, id: string, input: Partial<T>): T {
  const actor = getMockActor();
  const record = findRecord<T>(key, id);
  if (!canEditContent(actor.role, record.approvalStatus)) fail("forbidden", 403);
  assertUniqueSlug(key, input.slug as string, id);

  Object.assign(record, input, { updatedAt: new Date().toISOString(), updatedBy: actor.userId });
  persist();
  return record;
}

function transitionRecord<T extends ContentRecord>(
  key: CollectionKey,
  id: string,
  action: WorkflowAction,
  note?: string,
): T {
  const actor = getMockActor();
  const record = findRecord<T>(key, id);
  if (!canTransition(record.approvalStatus, action)) fail("invalid_transition", 409);
  if (!canPerform(actor.role, record.approvalStatus, action)) fail("forbidden", 403);

  const now = new Date().toISOString();
  if (action === "approve" || action === "return") {
    record.reviewedBy = actor.userId;
    record.reviewedAt = now;
    record.reviewNote = action === "return" ? note?.trim() || null : null;
  }
  if (action === "approve") {
    record.version = publishedVersion(record.version, record.publishedAt !== null);
    record.publishedAt = now;
  }
  record.approvalStatus = nextStatus(action);
  record.updatedAt = now;
  record.updatedBy = actor.userId;
  persist();
  return record;
}

function countByStatus(records: ContentRecord[]): Record<ContentStatus, number> {
  const counts = Object.fromEntries(CONTENT_STATUSES.map((status) => [status, 0])) as Record<
    ContentStatus,
    number
  >;
  records.forEach((record) => {
    counts[record.approvalStatus] += 1;
  });
  return counts;
}

export function fetchContentCounts(): Promise<ContentCounts> {
  return respond(() => ({
    services: countByStatus(getDb().services),
    articles: countByStatus(getDb().articles),
  }));
}

// Services

export function fetchAdminServices(filters: ContentFilters = {}): Promise<AdminService[]> {
  return respond(() => listCollection<AdminService>("services", filters));
}

export function fetchAdminService(id: string): Promise<AdminService> {
  return respond(() => findRecord<AdminService>("services", id));
}

export function createAdminService(input: ServiceInput): Promise<AdminService> {
  return respond(() => createRecord<AdminService>("services", input, "svc"));
}

export function updateAdminService(id: string, input: ServiceInput): Promise<AdminService> {
  return respond(() => updateRecord<AdminService>("services", id, input));
}

export function transitionAdminService(
  id: string,
  action: WorkflowAction,
  note?: string,
): Promise<AdminService> {
  return respond(() => transitionRecord<AdminService>("services", id, action, note));
}

// Articles

export function fetchAdminArticles(filters: ContentFilters = {}): Promise<AdminArticle[]> {
  return respond(() => listCollection<AdminArticle>("articles", filters));
}

export function fetchAdminArticle(id: string): Promise<AdminArticle> {
  return respond(() => findRecord<AdminArticle>("articles", id));
}

export function createAdminArticle(input: ArticleInput): Promise<AdminArticle> {
  return respond(() => createRecord<AdminArticle>("articles", input, "art"));
}

export function updateAdminArticle(id: string, input: ArticleInput): Promise<AdminArticle> {
  return respond(() => updateRecord<AdminArticle>("articles", id, input));
}

export function transitionAdminArticle(
  id: string,
  action: WorkflowAction,
  note?: string,
): Promise<AdminArticle> {
  return respond(() => transitionRecord<AdminArticle>("articles", id, action, note));
}

// Users & roles — keyed on user ID only (plan D0).

export function fetchAdminUsers(search = ""): Promise<AdminUser[]> {
  return respond(() => {
    if (!PERMISSIONS[getMockActor().role].manageRoles) fail("forbidden", 403);
    const query = search.trim().toLowerCase();
    return getDb().users.filter(
      (user) =>
        !query ||
        user.fullName.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query) ||
        user.id.startsWith(query),
    );
  });
}

export function setAdminUserRole(userId: string, role: Exclude<AppRole, "guest">): Promise<AdminUser> {
  return respond(() => {
    const actor = getMockActor();
    if (!PERMISSIONS[actor.role].manageRoles) fail("forbidden", 403);
    if (userId === actor.userId) fail("self_role_change", 409);
    const user = getDb().users.find((item) => item.id === userId) ?? fail("not_found", 404);
    user.role = role;
    persist();
    return user;
  });
}
