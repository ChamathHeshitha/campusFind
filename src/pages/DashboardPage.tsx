import {
  CheckCircle2,
  ClipboardList,
  Handshake,
  MessageSquare,
  PlusCircle,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ItemGrid } from '@/components/items';
import { PageHeader } from '@/components/layout';
import { Alert, Badge, Button, Card, CardContent } from '@/components/ui';
import { useAuth } from '@/hooks';
import { claimsService, itemsService } from '@/services';
import type { ItemClaim, ItemStatus, LostFoundItem } from '@/types';
import { formatRelativeTime } from '@/utils';

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [myItems, setMyItems] = useState<LostFoundItem[]>([]);
  const [myClaims, setMyClaims] = useState<ItemClaim[]>([]);
  const [incomingClaims, setIncomingClaims] = useState<ItemClaim[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyItemId, setBusyItemId] = useState<string | null>(null);
  const [busyClaimId, setBusyClaimId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    void Promise.all([
      itemsService.fetchMyItems(user.id),
      claimsService.fetchMyClaims(user.id),
      claimsService.fetchIncomingClaims(user.id),
    ]).then(([itemsRes, claimsRes, incomingRes]) => {
      if (!isMounted) return;
      if (itemsRes.error || claimsRes.error || incomingRes.error) {
        setError(
          itemsRes.error ?? claimsRes.error ?? incomingRes.error ?? 'Failed to load activity.',
        );
      } else {
        setMyItems(itemsRes.data ?? []);
        setMyClaims(claimsRes.data ?? []);
        setIncomingClaims(incomingRes.data ?? []);
      }
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [user]);

  const handleToggleStatus = async (item: LostFoundItem, nextStatus: ItemStatus) => {
    setActionError(null);
    setBusyItemId(item.id);

    const result = await itemsService.updateItemStatus(item.id, nextStatus);
    setBusyItemId(null);

    if (result.error || !result.data) {
      setActionError(result.error ?? 'Unable to update item status.');
      return;
    }

    setMyItems((prev) =>
      prev.map((existing) => (existing.id === item.id ? result.data! : existing)),
    );
  };

  const handleDeleteItem = async (item: LostFoundItem) => {
    setActionError(null);
    setBusyItemId(item.id);

    const result = await itemsService.deleteItem(item.id, item.imagePath);
    setBusyItemId(null);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    setMyItems((prev) => prev.filter((existing) => existing.id !== item.id));
    setIncomingClaims((prev) => prev.filter((claim) => claim.itemId !== item.id));
  };

  const handleResolveClaim = async (claim: ItemClaim, approve: boolean) => {
    setActionError(null);
    setBusyClaimId(claim.id);

    const nextClaimStatus = approve ? 'approved' : 'rejected';
    const claimRes = await claimsService.updateClaimStatus(claim.id, nextClaimStatus);

    if (claimRes.error || !claimRes.data) {
      setBusyClaimId(null);
      setActionError(claimRes.error ?? 'Unable to update request.');
      return;
    }

    setIncomingClaims((prev) =>
      prev.map((c) => (c.id === claim.id ? claimRes.data! : c)),
    );

    if (approve) {
      const itemRes = await itemsService.updateItemStatus(claim.itemId, 'resolved');
      if (itemRes.data) {
        setMyItems((prev) =>
          prev.map((existing) => (existing.id === claim.itemId ? itemRes.data! : existing)),
        );
      }
    }

    setBusyClaimId(null);
  };

  const resolvedCount = myItems.filter((item) => item.status === 'resolved').length;

  return (
    <div>
      <PageHeader
        badge="My Activity"
        title={`Welcome, ${profile?.fullName ?? user?.email ?? 'Campus Member'}`}
        description="Manage your reported items, respond to handover requests, and mark returned items Resolved."
        actions={
          <Link to="/report">
            <Button leftIcon={<PlusCircle className="h-4 w-4" aria-hidden="true" />}>
              New Report
            </Button>
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
        {/* Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  My Reports
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {myItems.length}
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/15 text-orange-400">
                <ClipboardList className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Handover Requests
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-white">
                  {incomingClaims.length + myClaims.length}
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-orange-400">
                <Handshake className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>

          <Card className="border-emerald-500/40 bg-emerald-500/10">
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                  Resolved Cases
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-emerald-300">
                  {resolvedCount}
                </p>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        </div>

        {actionError && <Alert variant="error">{actionError}</Alert>}

        {/* Incoming Requests on User's Reports */}
        {incomingClaims.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white">Incoming Handover Requests</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {incomingClaims.map((claim) => {
                const isBusy = busyClaimId === claim.id;
                return (
                  <Card key={claim.id}>
                    <CardContent className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            to={`/items/${claim.itemId}`}
                            className="text-sm font-bold text-white hover:text-orange-400"
                          >
                            {claim.itemTitle ?? 'Reported Item'}
                          </Link>
                          <p className="text-xs text-zinc-400">
                            From {claim.claimantName ?? 'Campus User'} &middot;{' '}
                            {formatRelativeTime(claim.createdAt)}
                          </p>
                        </div>
                        <Badge
                          variant={
                            claim.status === 'approved'
                              ? 'resolved'
                              : claim.status === 'pending'
                                ? 'soft'
                                : 'neutral'
                          }
                        >
                          {claim.status}
                        </Badge>
                      </div>

                      <p className="rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-sm text-zinc-200">
                        {claim.proofDescription}
                      </p>

                      {claim.status === 'pending' && (
                        <div className="flex flex-wrap gap-2">
                          <Button
                            size="sm"
                            variant="resolved"
                            isLoading={isBusy}
                            onClick={() => handleResolveClaim(claim, true)}
                            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                            className="flex-1"
                          >
                            Approve &amp; Mark Resolved
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => handleResolveClaim(claim, false)}
                            leftIcon={<XCircle className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />}
                          >
                            Decline
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </section>
        )}

        {/* User's Reported Items */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-white">My Reported Items</h2>

          <ItemGrid
            items={myItems}
            isLoading={isLoading}
            error={error}
            isConfigured={true}
            emptyTitle="You haven't reported any items yet"
            emptyDescription="When you report a lost or found item, you can manage its status and mark it resolved here."
            renderItemActions={(item) => {
              const isBusy = busyItemId === item.id;
              return (
                <>
                  {item.status !== 'resolved' ? (
                    <Button
                      size="sm"
                      variant="resolved"
                      isLoading={isBusy}
                      onClick={() => handleToggleStatus(item, 'resolved')}
                      leftIcon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />}
                      className="flex-1"
                    >
                      Mark Resolved
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      isLoading={isBusy}
                      onClick={() => handleToggleStatus(item, 'open')}
                      leftIcon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
                      className="flex-1"
                    >
                      Reopen
                    </Button>
                  )}

                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => handleDeleteItem(item)}
                    aria-label={`Delete ${item.title}`}
                    className="border-rose-500/30 text-rose-300 hover:bg-rose-500/15 hover:border-rose-500/60"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </Button>
                </>
              );
            }}
          />
        </section>

        {/* Outgoing Claims */}
        {myClaims.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-white">Requests I Sent</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {myClaims.map((claim) => (
                <Card key={claim.id}>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <Link
                        to={`/items/${claim.itemId}`}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-white hover:text-orange-400"
                      >
                        <MessageSquare className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                        {claim.itemTitle ?? 'View Item'}
                      </Link>
                      <Badge
                        variant={
                          claim.status === 'approved'
                            ? 'resolved'
                            : claim.status === 'pending'
                              ? 'soft'
                              : 'neutral'
                        }
                      >
                        {claim.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-zinc-300">{claim.proofDescription}</p>
                    <p className="text-[11px] text-zinc-500">
                      Sent {formatRelativeTime(claim.createdAt)}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
