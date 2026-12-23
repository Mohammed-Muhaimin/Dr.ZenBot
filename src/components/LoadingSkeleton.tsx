import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface LoadingSkeletonProps {
  label?: string;
}

export function LoadingSkeleton({ label = 'Processing...' }: LoadingSkeletonProps) {
  return (
    <Card className="w-full border shadow-sm">
      <CardHeader className="pb-3">
        <p className="text-sm font-medium text-primary">{label}</p>
        <Skeleton className="h-4 w-48" />
      </CardHeader>
      <CardContent className="space-y-3">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
        <Skeleton className="h-4 w-3/6" />
      </CardContent>
    </Card>
  );
}
