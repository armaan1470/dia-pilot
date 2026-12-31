// Browser-local admin API for demo mode (NEXT_PUBLIC_ADMIN_MOCK=true). It follows the same rules
// as the backend, so the admin screens can be worked on without a login or a server.

import type { AdminApi } from "@/lib/api/admin";
import { ApiError } from "@/lib/api/services";
import { getMockActor } from "@/lib/admin/mock-session";
import {
  canEditContent,
  canPerform,
  canTransition,
  isOwnWork,
  nextStatus,
  PERMISSIONS,
  publishedVersion,
} from "@/lib/admin/workflow";
import {
  RISK_LEVELS,
  type SafetyRule,
  type SafetyTestResult,
} from "@/lib/admin/safety";
import {
  CONTENT_STATUSES,
  type AdminArticle,
  type AdminErrorCode,
  type AdminService,
  type AddStaffInput,
  type ArticleInput,
  type ContentCounts,
  type ContentFilters,
  type ContentStatus,
  type ServiceInput,
  type StaffEvent,
  type StaffMember,
  type StaffWithPassword,
  type WorkflowAction,
} from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";
import { seedArticles, seedServices, seedStaff, seedStaffHistory } from "@/lib/mocks/admin";
import { mockAnalytics, mockHighRiskCases, seedSafetyRules } from "@/lib/mocks/admin-safety";

interface MockDb {
  services: AdminService[];
  articles: AdminArticle[];
  safetyRules: SafetyRule[];
  staff: StaffMember[];
  staffHistory: StaffEvent[];
}

const STORAGE_KEY = "diapilot.admin-mock-db.v4";
const MOCK_LATENCY_MS = 250;

let db: MockDb | null = null;

function createSeedDb(): MockDb {
  const withLive = <T extends { approvalStatus: ContentStatus; updatedBy: string | null }>(
    record: T,
  ) => ({
    ...record,
    isLive: record.approvalStatus === "approved",
    contributors: record.approvalStatus !== "approved" && record.updatedBy ? [record.updatedBy] : [],
  });
  return structuredClone({
    services: seedServices.map(withLive),
    articles: seedArticles.map(withLive),
    safetyRules: seedSafetyRules.map(withLive),
    staff: seedStaff,
    staffHistory: seedStaffHistory,
  });
}

function getDb(): MockDb {
  if (db) return db;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) db = JSON.parse(raw) as MockDb;
  } catch {
    db = null;
  }
  db ??= createSeedDb();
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
  db = createSeedDb();
  persist();
}

function fail(code: AdminErrorCode, status: number): never {
  throw new ApiError(code, status);
}

async function respond<T>(work: () => T): Promise<T> {
  await new Promise((resolve) => setTimeout(resolve, MOCK_LATENCY_MS));
  return structuredClone(work());
}

type ContentRecord = AdminService | AdminArticle | SafetyRule;
type CollectionKey = "services" | "articles" | "safetyRules";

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
    isLive: false,
    reviewedBy: null,
    reviewedAt: null,
    reviewNote: null,
    publishedAt: null,
    updatedAt: now,
    updatedBy: actor.userId,
    contributors: [actor.userId],
  } as T;
  (getDb()[key] as T[]).push(record);
  persist();
  return record;
}

function updateRecord<T extends ContentRecord>(key: CollectionKey, id: string, input: Partial<T>): T {
  const actor = getMockActor();
  const record = findRecord<T>(key, id);
  if (!canEditContent(actor.role, record.approvalStatus)) fail("forbidden", 403);
  if (record.publishedAt && input.slug !== record.slug) fail("slug_locked", 409);
  assertUniqueSlug(key, input.slug as string, id);

  Object.assign(record, input, {
    approvalStatus: "draft",
    updatedAt: new Date().toISOString(),
    updatedBy: actor.userId,
    contributors: withContributor(record, actor.userId),
  });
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
  if (!canTransition(record, action)) fail("invalid_transition", 409);
  if (!canPerform(actor.role, record, action)) fail("forbidden", 403);

  if (action === "approve" && isOwnWork(record, actor.userId)) fail("own_content", 403);

  const now = new Date().toISOString();
  if (action === "approve" || action === "return") {
    record.reviewedBy = actor.userId;
    record.reviewedAt = now;
    record.reviewNote = action === "return" ? note?.trim() || null : null;
  }
  if (action === "approve") {
    record.version = publishedVersion(record.version, record.publishedAt !== null);
    record.publishedAt = now;
    record.isLive = true;
    record.contributors = [];
  }
  if (action === "submit") record.contributors = withContributor(record, actor.userId);
  if (action === "retire") record.isLive = false;
  record.approvalStatus = nextStatus(action);
  record.updatedAt = now;
  record.updatedBy = actor.userId;
  persist();
  return record;
}

function withContributor(record: ContentRecord, userId: string): string[] {
  return [...new Set([...record.contributors, userId])];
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

function fetchContentCounts(): Promise<ContentCounts> {
  return respond(() => ({
    services: countByStatus(getDb().services),
    articles: countByStatus(getDb().articles),
    safetyRules: countByStatus(getDb().safetyRules),
  }));
}

// Services

function fetchAdminServices(filters: ContentFilters = {}): Promise<AdminService[]> {
  return respond(() => listCollection<AdminService>("services", filters));
}

function fetchAdminService(id: string): Promise<AdminService> {
  return respond(() => findRecord<AdminService>("services", id));
}

function createAdminService(input: ServiceInput): Promise<AdminService> {
  return respond(() => createRecord<AdminService>("services", input, "svc"));
}

function updateAdminService(id: string, input: ServiceInput): Promise<AdminService> {
  return respond(() => updateRecord<AdminService>("services", id, input));
}

function transitionAdminService(
  id: string,
  action: WorkflowAction,
  note?: string,
): Promise<AdminService> {
  return respond(() => transitionRecord<AdminService>("services", id, action, note));
}

// Articles

function fetchAdminArticles(filters: ContentFilters = {}): Promise<AdminArticle[]> {
  return respond(() => listCollection<AdminArticle>("articles", filters));
}

function fetchAdminArticle(id: string): Promise<AdminArticle> {
  return respond(() => findRecord<AdminArticle>("articles", id));
}

function createAdminArticle(input: ArticleInput): Promise<AdminArticle> {
  return respond(() => createRecord<AdminArticle>("articles", input, "art"));
}

function updateAdminArticle(id: string, input: ArticleInput): Promise<AdminArticle> {
  return respond(() => updateRecord<AdminArticle>("articles", id, input));
}

function transitionAdminArticle(
  id: string,
  action: WorkflowAction,
  note?: string,
): Promise<AdminArticle> {
  return respond(() => transitionRecord<AdminArticle>("articles", id, action, note));
}

// Safety rules

/** Checks phrases only: demo mode has no AI model, and the backend also ignores spelling variants. */
function testMessage(message: string, includeDrafts: boolean): SafetyTestResult {
  const text = message.toLowerCase();
  const rule = getDb()
    .safetyRules.filter((item) => (includeDrafts ? item.approvalStatus !== "retired" : item.isLive))
    .filter((item) =>
      [...item.phrasesAr, ...item.phrasesEn].some((phrase) => text.includes(phrase.toLowerCase())),
    )
    .sort((a, b) => RISK_LEVELS.indexOf(b.riskLevel) - RISK_LEVELS.indexOf(a.riskLevel))[0];
  return rule
    ? { intent: rule.intents[0] ?? null, riskLevel: rule.riskLevel, rule, classifiedBy: "phrase" }
    : { intent: null, riskLevel: null, rule: null, classifiedBy: "unavailable" };
}

// Staff

function manageStaff<T>(work: () => T): Promise<T> {
  return respond(() => {
    if (!PERMISSIONS[getMockActor().role].manageStaff) fail("forbidden", 403);
    return work();
  });
}

function findStaff(id: string): StaffMember {
  return getDb().staff.find((item) => item.id === id) ?? fail("not_found", 404);
}

/** Nobody manages their own account. */
function findOther(id: string, isActive: boolean): StaffMember {
  if (id === getMockActor().userId) fail("own_account", 409);
  const member = findStaff(id);
  if (member.isActive !== isActive) fail(isActive ? "staff_inactive" : "staff_active", 409);
  return member;
}

function changeStaff(
  member: StaffMember,
  action: StaffEvent["action"],
  changes: Partial<StaffMember>,
): StaffMember {
  const history = getDb().staffHistory;
  history.push({
    id: history.length + 1,
    staffName: member.fullName,
    action,
    oldRole: action === "added" ? null : member.role,
    newRole: changes.role ?? member.role,
    actorName: getMockActor().fullName,
    createdAt: new Date().toISOString(),
  });
  Object.assign(member, changes);
  persist();
  return member;
}

function withPassword(member: StaffMember): StaffWithPassword {
  return { ...member, temporaryPassword: "Demo1-Demo2-Demo3" };
}

function addStaff(input: AddStaffInput): Promise<StaffWithPassword> {
  return manageStaff(() => {
    const email = input.email.trim().toLowerCase();
    if (getDb().staff.some((item) => item.email === email)) fail("email_taken", 409);
    const member: StaffMember = {
      id: crypto.randomUUID(),
      fullName: input.fullName.trim(),
      email,
      role: input.role as StaffRole,
      isActive: true,
      mustChangePassword: true,
    };
    getDb().staff.push(member);
    return withPassword(changeStaff(member, "added", {}));
  });
}

export const mockAdminApi: AdminApi = {
  fetchContentCounts,
  fetchAdminServices,
  fetchAdminService,
  createAdminService,
  updateAdminService,
  transitionAdminService,
  fetchAdminArticles,
  fetchAdminArticle,
  createAdminArticle,
  updateAdminArticle,
  transitionAdminArticle,
  fetchSafetyRules: (filters = {}) =>
    respond(() => listCollection<SafetyRule>("safetyRules", filters)),
  fetchSafetyRule: (id) => respond(() => findRecord<SafetyRule>("safetyRules", id)),
  createSafetyRule: (input) =>
    respond(() => createRecord<SafetyRule>("safetyRules", input, "rule")),
  updateSafetyRule: (id, input) =>
    respond(() => updateRecord<SafetyRule>("safetyRules", id, input)),
  transitionSafetyRule: (id, action, note) =>
    respond(() => transitionRecord<SafetyRule>("safetyRules", id, action, note)),
  testSafetyMessage: (message, includeDrafts) => respond(() => testMessage(message, includeDrafts)),
  fetchAnalytics: (days) => respond(() => mockAnalytics(days)),
  fetchHighRiskCases: () => respond(mockHighRiskCases),
  fetchMe: () => respond(() => findStaff(getMockActor().userId)),
  changeOwnPassword: () => respond(() => undefined),
  fetchStaff: () => manageStaff(() => getDb().staff),
  fetchStaffHistory: () => manageStaff(() => [...getDb().staffHistory].reverse()),
  addStaff,
  changeStaffRole: (id, role) =>
    manageStaff(() => changeStaff(findOther(id, true), "role_changed", { role })),
  resetStaffPassword: (id) =>
    manageStaff(() =>
      withPassword(changeStaff(findOther(id, true), "password_reset", { mustChangePassword: true })),
    ),
  removeStaff: (id) =>
    manageStaff(() => changeStaff(findOther(id, true), "removed", { isActive: false })),
  restoreStaff: (id, role) =>
    manageStaff(() =>
      withPassword(
        changeStaff(findOther(id, false), "restored", { role, isActive: true, mustChangePassword: true }),
      ),
    ),
};
