import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MapPin,
  MessageSquare,
  PackageSearch,
  RotateCcw,
  Send,
  Tag,
  Trash2,
  User,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ItemStatusBadge } from '@/components/items';
import { Alert, Badge, Button, Card, CardContent, Spinner, Textarea } from '@/components/ui';
import { useAuth } from '@/hooks';
import { env } from '@/lib/env';
import { claimsService, itemsService } from '@/services';
import type { ItemClaim, ItemStatus, LostFoundItem } from '@/types';
import { formatDisplayDate, formatRelativeTime, getCategoryLabel } from '@/utils';

export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [item, setItem] = useState<LostFoundItem | null>(null);
  const [existingClaim, setExistingClaim] = useState<ItemClaim | null>(null);
  const [claimMessage, setClaimMessage] = useState('');
  const [isLoading, setIsLoading] = useState(Boolean(id && env.isSupabaseConfigured));
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [claimSuccess, setClaimSuccess] = useState<string | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!id || !env.isSupabaseConfigured) {
      return;
    }

    let isMounted = true;

    void itemsService.fetchItemById(id).then(async (result) => {
      if (!isMounted) return;
      if (result.error) {
        setError(result.error);
        setItem(null);
      } else {
        setItem(result.data);
        setError(null);

        if (user && result.data && user.id !== result.data.reporterId) {
          const claimRes = await claimsService.fetchUserClaimForItem(result.data.id, user.id);
          if (isMounted && claimRes.data) {
            setExistingClaim(claimRes.data);
          }
        }
      }
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [id, user]);

  const isOwner = Boolean(user && item && user.id === item.reporterId);

  const handleStatusChange = async (nextStatus: ItemStatus) => {
    if (!item) return;
    setActionError(null);
    setIsUpdating(true);

    const result = await itemsService.updateItemStatus(item.id, nextStatus);
    setIsUpdating(false);

    if (result.error || !result.data) {
      setActionError(result.error ?? 'Failed to update report status.');
      return;
    }

    setItem(result.data);
  };

  const handleDelete = async () => {
    if (!item) return;
    setActionError(null);
    setIsUpdating(true);

    const result = await itemsService.deleteItem(item.id, item.imagePath);
    setIsUpdating(false);

    if (result.error) {
      setActionError(result.error);
      return;
    }

    navigate('/dashboard', { replace: true });
  };

  const handleClaimSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!item || !user) return;

    if (claimMessage.trim().length < 5) {
      setActionError('Please enter a short message or contact detail (at least 5 characters).');
      return;
    }

    setActionError(null);
    setClaimSuccess(null);
    setIsUpdating(true);

    const result = await claimsService.submitClaim(user.id, {
      itemId: item.id,
      proofDescription: claimMessage,
    });

    setIsUpdating(false);

    if (result.error || !result.data) {
      setActionError(result.error ?? 'Could not send request.');
      return;
    }

    setExistingClaim(result.data);
    setClaimMessage('');
    setClaimSuccess('Your request has been sent to the reporter!');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Link
          to="/browse"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-orange-400 hover:text-orange-300"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Browse
        </Link>
      </div>

      {isLoading && <Spinner label="Fetching report details from Supabase..." />}

      {!isLoading && !env.isSupabaseConfigured && (
        <Alert variant="info" title="Supabase connection required">
          Configure <code className="rounded bg-zinc-900 px-1 py-0.5 text-xs">.env.local</code> to
          inspect live item reports by ID.
        </Alert>
      )}

      {!isLoading && env.isSupabaseConfigured && error && (
        <Alert variant="error" title="Unable to load report">
          {error}
        </Alert>
      )}

      {!isLoading && item && (
        <div className="space-y-6">
          {item.status === 'resolved' && (
            <Alert variant="success" title="Case Resolved">
              This item has been reunited and safely returned to its owner.
            </Alert>
          )}

          {actionError && <Alert variant="error">{actionError}</Alert>}
          {claimSuccess && <Alert variant="success">{claimSuccess}</Alert>}

          <Card className="overflow-hidden">
            <div className="grid md:grid-cols-2">
              <div className="flex min-h-72 items-center justify-center bg-zinc-950">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full max-h-96 w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-zinc-600">
                    <PackageSearch className="h-12 w-12 text-orange-500/60" aria-hidden="true" />
                    <span className="text-sm font-medium text-zinc-500">
                      No photo provided
                    </span>
                  </div>
                )}
              </div>

              <CardContent className="flex flex-col gap-4 p-6">
                <ItemStatusBadge type={item.type} status={item.status} />

                <h1 className="text-2xl font-bold text-white">{item.title}</h1>
                <p className="text-sm leading-relaxed text-zinc-300">{item.description}</p>

                <dl className="space-y-2.5 border-t border-zinc-800 pt-4 text-sm text-zinc-300">
                  <div className="flex items-center gap-2.5">
                    <Tag className="h-4 w-4 text-orange-400" aria-hidden="true" />
                    <dt className="font-medium text-zinc-400">Category:</dt>
                    <dd>{getCategoryLabel(item.category)}</dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <MapPin className="h-4 w-4 text-orange-500" aria-hidden="true" />
                    <dt className="font-medium text-zinc-400">Location:</dt>
                    <dd>
                      {item.campusLocation}
                      {item.locationDetails ? ` — ${item.locationDetails}` : ''}
                    </dd>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Calendar className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                    <dt className="font-medium text-zinc-400">Event Date:</dt>
                    <dd>{formatDisplayDate(item.eventDate)}</dd>
                  </div>
                  {item.reporterName && (
                    <div className="flex items-center gap-2.5">
                      <User className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                      <dt className="font-medium text-zinc-400">Posted By:</dt>
                      <dd>{item.reporterName}</dd>
                    </div>
                  )}
                </dl>

                <div className="mt-auto space-y-3 border-t border-zinc-800 pt-4">
                  {isOwner ? (
                    <div className="space-y-2.5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        Manage Your Report
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {item.status !== 'resolved' ? (
                          <Button
                            variant="resolved"
                            isLoading={isUpdating}
                            onClick={() => handleStatusChange('resolved')}
                            leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                            className="flex-1"
                          >
                            Mark as Resolved
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            isLoading={isUpdating}
                            onClick={() => handleStatusChange('open')}
                            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                            className="flex-1"
                          >
                            Reopen Report
                          </Button>
                        )}

                        {!confirmDelete ? (
                          <Button
                            variant="outline"
                            disabled={isUpdating}
                            onClick={() => setConfirmDelete(true)}
                            leftIcon={<Trash2 className="h-4 w-4 text-rose-400" aria-hidden="true" />}
                            className="border-rose-500/30 text-rose-300 hover:bg-rose-500/15 hover:border-rose-500/60"
                          >
                            Delete
                          </Button>
                        ) : (
                          <div className="flex w-full items-center justify-between gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs">
                            <span className="font-medium text-rose-200">
                              Permanently delete this report?
                            </span>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={isUpdating}
                                onClick={() => setConfirmDelete(false)}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                isLoading={isUpdating}
                                onClick={handleDelete}
                                className="bg-rose-600 hover:bg-rose-500"
                              >
                                Confirm
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : item.status === 'resolved' ? (
                    <Button
                      variant="resolved"
                      disabled
                      leftIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
                      className="w-full"
                    >
                      Reunited &amp; Resolved
                    </Button>
                  ) : existingClaim ? (
                    <div className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                          <MessageSquare className="h-3.5 w-3.5 text-orange-400" aria-hidden="true" />
                          Your Handover Request
                        </span>
                        <Badge
                          variant={
                            existingClaim.status === 'approved'
                              ? 'resolved'
                              : existingClaim.status === 'pending'
                                ? 'soft'
                                : 'neutral'
                          }
                        >
                          {existingClaim.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-zinc-200">{existingClaim.proofDescription}</p>
                      <p className="text-[11px] text-zinc-400">
                        Sent {formatRelativeTime(existingClaim.createdAt)}
                      </p>
                    </div>
                  ) : user ? (
                    <form onSubmit={handleClaimSubmit} className="space-y-3">
                      <Textarea
                        label={
                          item.type === 'found'
                            ? 'Claim This Item / Contact Finder'
                            : 'Found This Item? Contact Owner'
                        }
                        rows={3}
                        value={claimMessage}
                        onChange={(e) => setClaimMessage(e.target.value)}
                        placeholder={
                          item.type === 'found'
                            ? 'Share a short note or where/when you can pick it up (e.g., email or phone)...'
                            : 'Let the owner know where you found it or how to meet for handover...'
                        }
                        disabled={isUpdating}
                        required
                      />
                      <Button
                        type="submit"
                        isLoading={isUpdating}
                        leftIcon={<Send className="h-4 w-4" aria-hidden="true" />}
                        className="w-full"
                      >
                        {item.type === 'found' ? 'Send Claim Request' : 'Contact Owner'}
                      </Button>
                    </form>
                  ) : (
                    <Link to="/auth" state={{ from: `/items/${item.id}` }} className="block">
                      <Button className="w-full">Sign In to Claim or Contact</Button>
                    </Link>
                  )}
                </div>
              </CardContent>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
