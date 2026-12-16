import { Lock } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ReportItemForm } from '@/components/items';
import { PageHeader } from '@/components/layout';
import { Alert, Button } from '@/components/ui';
import { useAuth } from '@/hooks';
import type { ItemType } from '@/types';

export function ReportItemPage() {
  const { user, isConfigured } = useAuth();
  const [searchParams] = useSearchParams();
  const typeParam = searchParams.get('type');
  const initialType: ItemType = typeParam === 'found' ? 'found' : 'lost';

  return (
    <div>
      <PageHeader
        badge="Submit a Report"
        title="Report a Lost or Found Item"
        description="Log campus item details and upload a photo to help bring belongings back to their owner."
      />

      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {!user && (
          <Alert
            variant="info"
            title="Sign in to submit a report"
            action={
              <Link to="/auth" state={{ from: '/report' }}>
                <Button size="sm" leftIcon={<Lock className="h-3.5 w-3.5" aria-hidden="true" />}>
                  Sign In
                </Button>
              </Link>
            }
          >
            Create a quick account or sign in so finders or owners can message you about the item.
          </Alert>
        )}

        <ReportItemForm
          userId={user?.id}
          isConfigured={isConfigured}
          initialType={initialType}
        />
      </div>
    </div>
  );
}
