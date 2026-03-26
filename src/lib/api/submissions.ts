import { apiFetch } from './client';

export type ReviewStatus = 'approved' | 'rejected';

/** Row shape from `GET /submissions/admin/all` — `data.submissions[]`. */
export type AdminSubmission = {
  id: string;
  submissionId: string;
  eventId: string;
  eventName: string;
  userId: string;
  userIdentity: string;
  displayName: string | null;
  trackTitle: string;
  artistName: string;
  genre: string;
  youtubeUrl: string;
  aiLabel: string | null;
  status: string;
  voteCount: number;
  reviewDeadline: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  isAiAssisted: boolean;
  createdAt: string;
};

export type AdminSubmissionsPagination = {
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
};

export type FetchAdminSubmissionsResult = {
  submissions: AdminSubmission[];
  pagination: AdminSubmissionsPagination | null;
};

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
}

function pickStringLocal(
  raw: Record<string, unknown>,
  keys: string[]
): string {
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === 'string' && v.trim()) return v;
  }
  return '';
}

function pickNullableString(
  raw: Record<string, unknown>,
  keys: string[]
): string | null {
  const s = pickStringLocal(raw, keys);
  return s || null;
}

function pickNumber(
  raw: Record<string, unknown>,
  keys: string[],
  defaultVal = 0
): number {
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === 'number' && !Number.isNaN(v)) return v;
    if (typeof v === 'string' && v.trim() !== '') {
      const n = Number(v);
      if (!Number.isNaN(n)) return n;
    }
  }
  return defaultVal;
}

function pickBool(
  raw: Record<string, unknown>,
  keys: string[],
  defaultVal = false
): boolean {
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === 'boolean') return v;
  }
  return defaultVal;
}

function parseAdminSubmission(item: unknown): AdminSubmission | null {
  const o = asRecord(item);
  const idRaw = o.id ?? o._id;
  if (idRaw == null || String(idRaw).trim() === '') return null;
  const id = String(idRaw);
  return {
    id,
    submissionId: pickStringLocal(o, ['submissionId', 'submission_id']) || id,
    eventId: pickStringLocal(o, ['eventId', 'event_id']),
    eventName: pickStringLocal(o, ['eventName', 'event_name']) || '—',
    userId: pickStringLocal(o, ['userId', 'user_id']),
    userIdentity: pickStringLocal(o, ['userIdentity', 'user_identity']) || '—',
    displayName: pickNullableString(o, ['displayName', 'display_name']),
    trackTitle: pickStringLocal(o, ['trackTitle', 'track_title', 'title']) || '—',
    artistName: pickStringLocal(o, ['artistName', 'artist_name', 'artist']) || '—',
    genre: pickStringLocal(o, ['genre']) || '—',
    youtubeUrl: pickStringLocal(o, ['youtubeUrl', 'youtube_url', 'videoUrl']) || '',
    aiLabel: pickNullableString(o, ['aiLabel', 'ai_label']),
    status:
      pickStringLocal(o, ['status', 'reviewStatus', 'submissionStatus']) || '—',
    voteCount: pickNumber(o, ['voteCount', 'vote_count']),
    reviewDeadline: pickNullableString(o, ['reviewDeadline', 'review_deadline']),
    reviewedBy: pickNullableString(o, ['reviewedBy', 'reviewed_by']),
    reviewedAt: pickNullableString(o, ['reviewedAt', 'reviewed_at']),
    rejectionReason: pickNullableString(o, [
      'rejectionReason',
      'rejection_reason',
    ]),
    isAiAssisted: pickBool(o, ['isAiAssisted', 'is_ai_assisted']),
    createdAt:
      pickStringLocal(o, ['createdAt', 'created_at', 'submittedAt']) || '',
  };
}

/** Supports `{ data: { submissions, pagination } }`, legacy arrays, etc. */
function unwrapList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const o = payload as Record<string, unknown>;
    const data = o.data;
    if (Array.isArray(data)) return data;
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      const d = data as Record<string, unknown>;
      const subs = d.submissions;
      if (Array.isArray(subs)) return subs;
    }
    const inner =
      o.submissions ?? o.items ?? o.results ?? o.records;
    if (Array.isArray(inner)) return inner;
  }
  return [];
}

function extractPagination(payload: unknown): AdminSubmissionsPagination | null {
  if (!payload || typeof payload !== 'object') return null;
  const o = payload as Record<string, unknown>;
  const data = o.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const d = data as Record<string, unknown>;
  const p = d.pagination;
  if (!p || typeof p !== 'object') return null;
  const pr = p as Record<string, unknown>;
  return {
    total: pickNumber(pr, ['total'], 0),
    limit: pickNumber(pr, ['limit'], 50),
    offset: pickNumber(pr, ['offset'], 0),
    hasMore: typeof pr.hasMore === 'boolean' ? pr.hasMore : false,
  };
}

/** Admin list tabs — map to `status` query (omit for “all”). */
export type SubmissionListTab = 'all' | 'pending' | 'approved' | 'rejected';

export const SUBMISSIONS_ADMIN_LIST_PATH = '/submissions/admin/all';
export const SUBMISSIONS_LIST_LIMIT_DEFAULT = 50;

export type FetchAdminSubmissionsOptions = {
  limit?: number;
  offset?: number;
};

function buildAdminSubmissionsQuery(
  tab: SubmissionListTab,
  limit: number,
  offset: number
): string {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  if (tab !== 'all') {
    params.set('status', tab);
  }
  return `${SUBMISSIONS_ADMIN_LIST_PATH}?${params.toString()}`;
}

/** Human-readable request line for docs / UI. */
export function describeAdminSubmissionsRequest(
  tab: SubmissionListTab,
  limit = SUBMISSIONS_LIST_LIMIT_DEFAULT,
  offset = 0
): string {
  return `GET ${buildAdminSubmissionsQuery(tab, limit, offset)}`;
}

export async function fetchAdminSubmissions(
  tab: SubmissionListTab,
  options?: FetchAdminSubmissionsOptions
): Promise<FetchAdminSubmissionsResult> {
  const limit = options?.limit ?? SUBMISSIONS_LIST_LIMIT_DEFAULT;
  const offset = options?.offset ?? 0;
  const path = buildAdminSubmissionsQuery(tab, limit, offset);
  const raw = await apiFetch<unknown>(path);
  const submissions = unwrapList(raw)
    .map(parseAdminSubmission)
    .filter((x): x is AdminSubmission => x != null);
  return {
    submissions,
    pagination: extractPagination(raw),
  };
}

export type ReviewBody =
  | { status: 'approved' }
  | { status: 'rejected'; rejectionReason: string };

/** PATCH /submissions/:id/review */
export async function reviewSubmission(
  submissionId: string,
  body: ReviewBody
): Promise<void> {
  const payload =
    body.status === 'approved'
      ? { status: 'approved' as const }
      : {
          status: 'rejected' as const,
          rejectionReason: body.rejectionReason.trim(),
        };

  await apiFetch(`/submissions/${encodeURIComponent(submissionId)}/review`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function pickString(
  raw: Record<string, unknown>,
  keys: string[]
): string {
  return pickStringLocal(raw, keys);
}

export function pickDate(raw: Record<string, unknown>, keys: string[]): string {
  const s = pickString(raw, keys);
  if (!s) return '—';
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? s : d.toLocaleString();
}

export function pickSubmissionStatus(raw: Record<string, unknown>): string {
  const s = pickString(raw, [
    'status',
    'reviewStatus',
    'submissionStatus',
    'state',
  ]);
  return s || '—';
}
