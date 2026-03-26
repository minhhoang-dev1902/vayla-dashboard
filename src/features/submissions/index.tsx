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
  describeAdminSubmissionsRequest,
  fetchAdminSubmissions,
  reviewSubmission,
  type AdminSubmission,
  type SubmissionListTab,
} from '@/lib/api/submissions';
import { getApiBaseUrl } from '@/lib/api/config';
import { YoutubeThumbLink } from './YoutubeThumbLink';

const TAB_LABELS: Record<SubmissionListTab, string> = {
  all: 'All',
  pending: 'Pending',
  approved: 'Approved',
  rejected: 'Rejected',
};

const EMPTY_BY_TAB: Record<SubmissionListTab, string> = {
  all: 'No submissions.',
  pending: 'No submissions pending review.',
  approved: 'No approved submissions.',
  rejected: 'No rejected submissions.',
};

function isSubmissionTab(v: string): v is SubmissionListTab {
  return v === 'all' || v === 'pending' || v === 'approved' || v === 'rejected';
}

function formatSubmittedAt(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleString();
}

function rowUserLabel(s: AdminSubmission): string {
  if (s.displayName) return `${s.userIdentity} · ${s.displayName}`;
  return s.userIdentity || '—';
}

/** Dialog subtitle: track + artist. */
function rowSummary(s: AdminSubmission): string {
  const t = s.trackTitle;
  const a = s.artistName;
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
  const [rejectTarget, setRejectTarget] = useState<AdminSubmission | null>(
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
          ? 'Submission approved.'
          : 'Submission rejected.'
      );
      setRejectOpen(false);
      setRejectTarget(null);
      setRejectionReason('');
    },
    onError: (err: Error) => {
      toast.error(err.message || 'Action failed');
    },
  });

  const busyId =
    reviewMutation.isPending && reviewMutation.variables
      ? reviewMutation.variables.id
      : null;

  const rows = listQuery.data?.submissions ?? [];
  const pagination = listQuery.data?.pagination;

  const openReject = (s: AdminSubmission) => {
    setRejectTarget(s);
    setRejectionReason('');
    setRejectOpen(true);
  };

  const confirmReject = () => {
    if (!rejectTarget) return;
    const reason = rejectionReason.trim();
    if (!reason) {
      toast.error('Please enter a rejection reason');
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
          Submissions
        </h1>
        <p className="text-slate-600">
          {TAB_LABELS[tab]} —{' '}
          <code className="rounded bg-slate-100 px-1 text-xs break-all">
            {describeAdminSubmissionsRequest(tab)}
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
            <CardTitle className="text-amber-900">API not configured</CardTitle>
            <CardDescription className="text-amber-800">
              Add{' '}
              <code className="rounded bg-white px-1">VITE_API_BASE_URL</code>{' '}
              to your <code className="rounded bg-white px-1">.env</code> file.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {listQuery.isError && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle className="text-destructive">
              Failed to load list
            </CardTitle>
            <CardDescription>
              {listQuery.error instanceof ApiError
                ? listQuery.error.message
                : String(listQuery.error)}
              <span className="mt-2 block text-xs text-muted-foreground">
                If you see 404, check that{' '}
                <code className="rounded bg-muted px-1">GET /submissions/admin/all</code>{' '}
                and query params match your API.
              </span>
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <Card>
          <CardContent>
          {listQuery.isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          )}

          {listQuery.isSuccess && apiConfigured && rows.length === 0 && (
            <p className="py-8 text-center text-slate-600">
              {EMPTY_BY_TAB[tab]}
            </p>
          )}

          {listQuery.isSuccess && rows.length > 0 && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">Clip</TableHead>
                  <TableHead className="hidden w-[140px] font-mono text-xs sm:table-cell">
                    SUB ID
                  </TableHead>
                  <TableHead>Track</TableHead>
                  <TableHead className="hidden md:table-cell">Artist</TableHead>
                  <TableHead className="hidden min-w-[140px] lg:table-cell">
                    Event
                  </TableHead>
                  <TableHead className="hidden min-w-[120px] xl:table-cell">
                    User
                  </TableHead>
                  <TableHead className="hidden w-[100px] lg:table-cell">
                    Genre
                  </TableHead>
                  <TableHead className="hidden min-w-[160px] lg:table-cell">
                    Submitted
                  </TableHead>
                  <TableHead className="hidden w-[130px] md:table-cell">
                    Status
                  </TableHead>
                  {showReviewActions && (
                    <TableHead className="w-[200px] text-right">
                      Actions
                    </TableHead>
                  )}
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const statusText = row.status;
                  return (
                    <TableRow key={row.id}>
                      <TableCell className="align-top">
                        <YoutubeThumbLink url={row.youtubeUrl} />
                      </TableCell>
                      <TableCell className="hidden align-top font-mono text-xs text-muted-foreground sm:table-cell">
                        {row.submissionId}
                      </TableCell>
                      <TableCell className="align-top font-medium">
                        {row.trackTitle}
                        <p className="mt-1 text-muted-foreground text-sm md:hidden">
                          {row.artistName}
                        </p>
                        <p className="mt-1 text-muted-foreground text-xs lg:hidden">
                          {formatSubmittedAt(row.createdAt)}
                        </p>
                        <p className="mt-1 hidden text-muted-foreground text-xs lg:block xl:hidden">
                          {rowUserLabel(row)}
                        </p>
                      </TableCell>
                      <TableCell className="hidden align-top md:table-cell">
                        {row.artistName}
                      </TableCell>
                      <TableCell className="hidden max-w-[200px] align-top text-muted-foreground text-sm lg:table-cell">
                        <span className="line-clamp-2" title={row.eventName}>
                          {row.eventName}
                        </span>
                      </TableCell>
                      <TableCell className="hidden align-top text-muted-foreground text-sm xl:table-cell">
                        <span className="line-clamp-2" title={rowUserLabel(row)}>
                          {rowUserLabel(row)}
                        </span>
                      </TableCell>
                      <TableCell className="hidden align-top text-sm lg:table-cell">
                        {row.genre}
                      </TableCell>
                      <TableCell className="hidden align-top text-muted-foreground text-sm lg:table-cell">
                        {formatSubmittedAt(row.createdAt)}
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
                                  Approve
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
                              Reject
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
            <DialogTitle>Reject submission</DialogTitle>
            <DialogDescription>
              {rejectTarget && (
                <>
                  ID:{' '}
                  <span className="font-mono text-xs">
                    {rejectTarget.submissionId}
                  </span>
                  <br />
                  {rowSummary(rejectTarget)}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-2">
            <label htmlFor="rejection-reason" className="text-sm font-medium">
              Rejection reason <span className="text-destructive">*</span>
            </label>
            <Textarea
              id="rejection-reason"
              required
              placeholder="Enter rejection reason…"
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
              Cancel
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
                'Confirm reject'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
