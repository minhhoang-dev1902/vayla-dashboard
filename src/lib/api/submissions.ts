import { apiFetch } from './client';

export type ReviewStatus = 'approved' | 'rejected';

export type PendingSubmission = {
  id: string;
  /** Dữ liệu thô từ API (field tên có thể khác từng backend) */
  raw: Record<string, unknown>;
};

function asRecord(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v)
    ? (v as Record<string, unknown>)
    : {};
}

function normalizeItem(item: unknown): PendingSubmission | null {
  const o = asRecord(item);
  const id = o.id ?? o.submissionId ?? o._id;
  if (id == null || id === '') return null;
  return { id: String(id), raw: o };
}

function unwrapList(payload: unknown): unknown[] {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === 'object') {
    const o = payload as Record<string, unknown>;
    const inner = o.data ?? o.items ?? o.submissions ?? o.results ?? o.records;
    if (Array.isArray(inner)) return inner;
  }
  return [];
}

/** Tab danh sách admin — endpoint theo cùng pattern với `/admin/pending`. */
export type SubmissionListTab = 'all' | 'pending' | 'approved' | 'rejected';

const ADMIN_SUBMISSIONS_PATH: Record<SubmissionListTab, string> = {
  /** Tất cả — nếu backend 404, đổi sang `/submissions/admin/all` */
  all: '/submissions/admin',
  pending: '/submissions/admin/pending',
  approved: '/submissions/admin/approved',
  rejected: '/submissions/admin/rejected',
};

export async function fetchAdminSubmissions(
  tab: SubmissionListTab
): Promise<PendingSubmission[]> {
  const raw = await apiFetch<unknown>(ADMIN_SUBMISSIONS_PATH[tab]);
  return unwrapList(raw)
    .map(normalizeItem)
    .filter((x): x is PendingSubmission => x != null);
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
  for (const k of keys) {
    const v = raw[k];
    if (typeof v === 'string' && v.trim()) return v;
  }
  return '';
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
