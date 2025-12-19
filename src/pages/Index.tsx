import { useSeoMeta } from '@unhead/react';
import { useTreasures } from '@/hooks/useTreasures';
import { TreasureCard } from '@/components/TreasureCard';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Index = () => {
  useSeoMeta({
    title: 'Cached - Latest Nostr Geocaches',
    description: 'Track the newest geocaches on Nostr in real-time. Fresh finds, cached for you.',
  });

  const { data: treasures, isLoading, error, refetch, isRefetching } = useTreasures(50);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      {/* Header */}
      <header className="border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 sticky top-0 z-10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded bg-green-600 dark:bg-green-500 flex items-center justify-center">
                <MapPin className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100">
                  Cached
                </h1>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  Latest geocaches on Nostr
                </p>
              </div>
            </div>
            <Button
              onClick={() => refetch()}
              disabled={isRefetching}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Loading State */}
        {isLoading && (
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-3">
                  <div className="flex gap-3">
                    <Skeleton className="h-20 w-20 rounded" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-3/4" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2">
                          <Skeleton className="h-5 w-5 rounded-full" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                        <Skeleton className="h-3 w-12" />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="border-dashed border-2 border-red-200 dark:border-red-900/50">
            <CardContent className="py-12 px-8 text-center">
              <div className="max-w-sm mx-auto space-y-4">
                <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto">
                  <MapPin className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Failed to load geocaches</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {error instanceof Error ? error.message : 'An error occurred while fetching geocaches'}
                  </p>
                  <Button onClick={() => refetch()} variant="outline">
                    Try Again
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!isLoading && !error && treasures?.length === 0 && (
          <Card className="border-dashed border-2">
            <CardContent className="py-12 px-8 text-center">
              <div className="max-w-sm mx-auto space-y-6">
                <div className="h-20 w-20 rounded-full bg-neutral-100 dark:bg-neutral-800 flex items-center justify-center mx-auto">
                  <Sparkles className="h-10 w-10 text-neutral-600 dark:text-neutral-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">No geocaches found</h3>
                  <p className="text-muted-foreground">
                    No geocaches available at the moment. Check back soon for new adventures!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Treasures List */}
        {!isLoading && treasures && treasures.length > 0 && (
          <>
            <div className="mb-4 flex items-center gap-2 text-sm text-neutral-600 dark:text-neutral-400">
              <Sparkles className="h-4 w-4 text-green-600 dark:text-green-500" />
              <span>
                Showing {treasures.length} geocache{treasures.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="space-y-2">
              {treasures.map((treasure) => (
                <TreasureCard key={treasure.id} event={treasure} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center gap-3 text-sm text-neutral-600 dark:text-neutral-400">
            <div className="flex items-center gap-1.5">
              <span>Powered by</span>
              <a
                href="https://nostr.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-green-700 dark:text-green-400 hover:underline"
              >
                Nostr
              </a>
              <span>•</span>
              <a
                href="https://nostrhub.io/naddr1qvzqqqyj3spzppscgyy746fhmrt0nq955z6xmf80pkvrat0yq0hpknqtd00z8z68qy28wumn8ghj7un9d3shjtnyv9kh2uewd9hsqxmjd9ekjmn894kkzun0dahz6er4vd4j6wpkxyurgvfs8yxufrfp"
                target="_blank"
                rel="noopener noreferrer"
                className="text-green-700 dark:text-green-400 hover:underline"
              >
                Kind 37516
              </a>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Check out</span>
              <a
                href="https://treasures.to"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-neutral-900 dark:text-neutral-100 hover:underline"
              >
                treasures.to
              </a>
              <span>for the full geocaching experience</span>
            </div>
            <a
              href="https://shakespeare.diy"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-neutral-900 dark:hover:text-neutral-100"
            >
              Vibed with Shakespeare
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
