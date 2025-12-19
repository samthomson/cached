import { useSeoMeta } from '@unhead/react';
import { useTreasures } from '@/hooks/useTreasures';
import { TreasureCard } from '@/components/TreasureCard';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { MapPin, Sparkles, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Index = () => {
  useSeoMeta({
    title: 'Treasure Feed - Newest Nostr Geocaches',
    description: 'Discover the newest treasures and geocaches on Nostr. A real-time feed of hidden gems waiting to be found.',
  });

  const { data: treasures, isLoading, error, refetch, isRefetching } = useTreasures(50);

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 dark:from-gray-950 dark:via-gray-900 dark:to-amber-950">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg">
                <MapPin className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
                  Treasure Feed
                </h1>
                <p className="text-sm text-muted-foreground">
                  Newest geocaches from treasures.to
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
          <Card className="border-dashed border-2 border-red-200">
            <CardContent className="py-12 px-8 text-center">
              <div className="max-w-sm mx-auto space-y-4">
                <div className="h-16 w-16 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center mx-auto">
                  <MapPin className="h-8 w-8 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">Failed to load treasures</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    {error instanceof Error ? error.message : 'An error occurred while fetching treasures'}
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
                <div className="h-20 w-20 rounded-full bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/20 dark:to-orange-900/20 flex items-center justify-center mx-auto">
                  <Sparkles className="h-10 w-10 text-amber-600 dark:text-amber-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg mb-2">No treasures found</h3>
                  <p className="text-muted-foreground">
                    No geocaches available at the moment. Check back soon for new treasures!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Treasures List */}
        {!isLoading && treasures && treasures.length > 0 && (
          <>
            <div className="mb-4 flex items-center gap-2 text-sm text-muted-foreground">
              <Sparkles className="h-4 w-4 text-amber-600" />
              <span>
                Showing {treasures.length} treasure{treasures.length !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="space-y-3">
              {treasures.map((treasure) => (
                <TreasureCard key={treasure.id} event={treasure} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/50 dark:bg-gray-900/50 backdrop-blur mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span>Powered by</span>
              <a
                href="https://treasures.to"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-amber-700 hover:text-amber-800 hover:underline"
              >
                treasures.to
              </a>
            </div>
            <a
              href="https://shakespeare.diy"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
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
