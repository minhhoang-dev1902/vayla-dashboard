import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Loader2, X } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/app/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/app/components/ui/dialog';
import { Skeleton } from '@/app/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Textarea } from '@/app/components/ui/textarea';
import { ApiError } from '@/lib/api/client';
import {
  fetchAdminSubmissions,
  pickDate,
  pickString,
  pickSubmissionStatus,
  reviewSubmission,
  type PendingSubmission,
  type SubmissionListTab,
} from '@/lib/api/submissions';
import { getApiBaseUrl } from '@/lib/api/config';
import { YoutubeThumbLink } from './YoutubeThumbLink';

const TAB_LABELS: Record<SubmissionListTab, string> = {
  all: 'Tất cả',
  pending: 'Chờ duyệt',
  approved: 'Đã duyệt',
  rejected: 'Đã từ chối',
};

const EMPTY_BY_TAB: Record<SubmissionListTab, string> = {
  all: 'Không có submission nào.',
  pending: 'Không có submission đang chờ duyệt.',
  approved: 'Không có submission đã duyệt.',
  rejected: 'Không có submission đã từ chối.',
};

const API_BY_TAB: Record<SubmissionListTab, string> = {
  all: 'GET /submissions/admin',
  pending: 'GET /submissions/admin/pending',
  approved: 'GET /submissions/admin/approved',
  rejected: 'GET /submissions/admin/rejected',
};

function isSubmissionTab(v: string): v is SubmissionListTab {
  return v === 'all' || v === 'pending' || v === 'approved' || v === 'rejected';
}

function rowTrackTitle(s: PendingSubmission) {
  return pickString(s.raw, ['trackTitle', 'title', 'name']) || '—';
}

function rowArtistName(s: PendingSubmission) {
  return pickString(s.raw, ['artistName', 'artist', 'artist_name']) || '—';
}

function rowYoutubeUrl(s: PendingSubmission) {
  return pickString(s.raw, ['youtubeUrl', 'youtube_url', 'videoUrl']) || '';
}

function rowSubmissionCode(s: PendingSubmission) {
  return pickString(s.raw, ['submissionId', 'submission_id']) || s.id;
}

/** Tiêu đề trong dialog (track + artist). */
function rowSummary(s: PendingSubmission) {
  const t = rowTrackTitle(s);
  const a = rowArtistName(s);
  if (t === '—' && a === '—') return '—';
  if (a === '—') return t;
  if (t === '—') return a;
  return `${t} — ${a}`;
}

function statusBadgeVariant(
  status: string
): 'default' | 'secondary' | 'destructive' | 'outline' {
  const u = status.toLowerCase();
  if (u.includes('approv') || u === 'published') return 'default';
  if (u.includes('reject') || u.includes('denied')) return 'destructive';
  if (u.includes('pending') || u.includes('wait') || u.includes('review'))
    return 'secondary';
  return 'outline';
}

export default function SubmissionsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<SubmissionListTab>('pending');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectTarget, setRejectTarget] = useState<PendingSubmission | null>(
    null
  );
  const [rejectionReason, setRejectionReason] = useState('');

  const apiConfigured = Boolean(getApiBaseUrl());

  const listQuery = useQuery({
    queryKey: ['submissions', 'admin', tab],
    queryFn: () => fetchAdminSubmissions(tab),
    enabled: apiConfigured,
  });

  const reviewMutation = useMutation({
    mutationFn: async (
      vars:
        | { id: string; status: 'approved' }
        | { id: string; status: 'rejected'; rejectionReason: string }
    ) => {
      if (vars.status === 'approved') {
        await reviewSubmission(vars.id, { status: 'approved' });
      } else {
        await reviewSubmission(vars.id, {
          status: 'rejected',
          rejectionReason: vars.rejectionReason,
        });
      }
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['submissions', 'admin'] });
      toast.success(
        vars.status === 'approved'
          ? 'Đã duyệt submission.'
          : 'Đã từ chối submission.'
      );
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectionReason('');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Thao tác thất bại');
    },
  });

  const busyId =
    reviewMutation.isPending && reviewMutation.variables
      ? reviewMutation.variables.id
      : null;

  const openReject = (s: PendingSubmission) => {
    setRejectTarget(s);
    setRejectionReason('');
    setRejectOpen(true);
  };

  const confirmReject = () => {
    if (!rejectTarget) return;
    const reason = rejectionReason.trim();
    if (!reason) {
      toast.error('Vui lòng nhập lý do từ chối (rejectionReason)');
      return;
    }
    reviewMutation.mutate({
      id: rejectTarget.id,
      status: 'rejected',
      rejectionReason: reason,
    });
  };

  const showReviewActions = tab === 'pending';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2 text-3xl font-bold text-[#1a1a2e]">
          Danh sách submissions
        </h1>
        <p className="text-slate-600">
          {TAB_LABELS[tab]} —{' '}
          <code className="rounded bg-slate-100 px-1 text-xs">
            {API_BY_TAB[tab]}
          </code>
        </p>
      </div>

      <Tabs
        value={tab}
        onValueChange={(v) => {
          if (isSubmissionTab(v)) setTab(v);
        }}
        className="gap-4"
      >
        <TabsList className="grid h-auto w-full max-w-2xl grid-cols-2 gap-1 p-1 sm:grid-cols-4">
          {(Object.keys(TAB_LABELS) as SubmissionListTab[]).map((key) => (
            <TabsTrigger key={key} value={key} className="px-2 text-xs sm:text-sm">
              {TAB_LABELS[key]}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {!apiConfigured && (
        <Card className="border-amber-200 bg-amber-50/80">
          <CardHeader>
            <CardTitle className="text-amber-900">Thiếu cấu hình API</CardTitle>
            <CardDescription className="text-amber-800">
              Thêm{' '}
              <code className="rounded bg-white px-1">VITE_API_BASE_URL</code>{' '}
              vào file <code className="rounded bg-white px-1">.env</code>.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {listQuery.isError && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive">
              Không tải được danh sách
            </CardTitle>
            <CardDescription>
              {listQuery.error instanceof ApiError
                ? listQuery.error.message
                : String(listQuery.error)}
              <span className="mt-2 block text-xs text-muted-foreground">
                Nếu 404: backend có thể dùng path/query khác — chỉnh{' '}
                <code className="rounded bg-muted px-1">ADMIN_SUBMISSIONS_PATH</code>{' '}
                trong <code className="rounded bg-muted px-1">submissions.ts</code>.
              </span>
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{TAB_LABELS[tab]}</CardTitle>
          <CardDescription>
            {showReviewActions ? (
              <>
                Approve / Reject:{' '}
                <code className="rounded bg-slate-100 px-1 text-xs">
                  PATCH /submissions/:id/review
                </code>
              </>
            ) : (
              'Chỉ xem danh sách — duyệt/từ chối ở tab Chờ duyệt.'
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {listQuery.isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          )}

          {listQuery.isSuccess && apiConfigured && listQuery.data.length === 0 && (
            <p className="py-8 text-center text-slate-600">
              {EMPTY_BY_TAB[tab]}
            </p>
          )}

          {listQuery.isSuccess && listQuery.data.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">Clip</TableHead>
                  <TableHead className="hidden w-[140px] font-mono text-xs sm:table-cell">
                    Mã SUB
                  </TableHead>
                  <TableHead>Track</TableHead>
                  <TableHead className="hidden md:table-cell">Nghệ sĩ</TableHead>
                  <TableHead className="hidden min-w-[160px] lg:table-cell">
                    Thời gian
                  </TableHead>
                  <TableHead className="hidden w-[130px] md:table-cell">
                    Trạng thái
                  </TableHead>
                  {showReviewActions && (
                    <TableHead className="w-[200px] text-right">
                      Thao tác
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {listQuery.data.map((row) => {
                  const statusText = pickSubmissionStatus(row.raw);
                  const yt = rowYoutubeUrl(row);
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="align-top">
                        <YoutubeThumbLink url={yt} />
                      </TableCell>
                      <TableCell className="hidden align-top font-mono text-xs text-muted-foreground sm:table-cell">
                        {rowSubmissionCode(row)}
                      </TableCell>
                      <TableCell className="align-top font-medium">
                        {rowTrackTitle(row)}
                        <p className="mt-1 text-muted-foreground text-sm md:hidden">
                          {rowArtistName(row)}
                        </p>
                        <p className="mt-1 text-muted-foreground text-xs lg:hidden">
                          {pickDate(row.raw, [
                            'createdAt',
                            'submittedAt',
                            'updatedAt',
                          ])}
                        </p>
                      </TableCell>
                      <TableCell className="hidden align-top md:table-cell">
                        {rowArtistName(row)}
                      </TableCell>
                      <TableCell className="hidden align-top text-muted-foreground text-sm lg:table-cell">
                        {pickDate(row.raw, [
                          'createdAt',
                          'submittedAt',
                          'updatedAt',
                        ])}
                      </TableCell>
                      <TableCell className="hidden align-top md:table-cell">
                        <Badge variant={statusBadgeVariant(statusText)}>
                          {statusText}
                        </Badge>
                      </TableCell>
                      {showReviewActions && (
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              className="bg-[#1a7a5e] hover:bg-[#0f5e47]"
                              disabled={busyId === row.id}
                              onClick={() =>
                                reviewMutation.mutate({
                                  id: row.id,
                                  status: 'approved',
                                })
                              }
                            >
                              {busyId === row.id &&
                              reviewMutation.variables?.status ===
                                'approved' ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <>
                                  <Check className="size-4" />
                                  Duyệt
                                </>
                              )}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-destructive/50 text-destructive hover:bg-destructive/10"
                              disabled={busyId === row.id}
                              onClick={() => openReject(row)}
                            >
                              <X className="size-4" />
                              Từ chối
                            </Button>
                          </div>
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Từ chối submission</DialogTitle>
            <DialogDescription>
              {rejectTarget && (
                <>
                  Mã:{' '}
                  <span className="font-mono text-xs">
                    {rowSubmissionCode(rejectTarget)}
                  </span>
                  <br />
                  {rowSummary(rejectTarget)}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <label htmlFor="rejection-reason" className="text-sm font-medium">
              Lý do từ chối <span className="text-destructive">*</span>
            </label>
            <Textarea
              id="rejection-reason"
              required
              placeholder="Nhập lý do từ chối…"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              rows={3}
            />
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={
                !rejectTarget ||
                !rejectionReason.trim() ||
                (busyId === rejectTarget?.id &&
                  reviewMutation.variables?.status === 'rejected')
              }
              onClick={confirmReject}
            >
              {busyId === rejectTarget?.id &&
              reviewMutation.variables?.status === 'rejected' ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                'Xác nhận từ chối'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
