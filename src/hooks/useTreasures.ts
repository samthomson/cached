import { useNostr } from '@nostrify/react';
import { useQuery } from '@tanstack/react-query';
import type { NostrEvent } from '@nostrify/nostrify';

/**
 * Validator for geocache listing events (kind 37516)
 */
function validateTreasureEvent(event: NostrEvent): boolean {
  // Check if it's a geocache listing event
  if (event.kind !== 37516) return false;

  // Check for required tags - at minimum we need a 'd' tag for identifier
  const d = event.tags.find(([name]) => name === 'd')?.[1];
  if (!d) return false;

  return true;
}

/**
 * Hook to fetch and display treasure/geocache listings
 * @param limit - Number of treasures to fetch (default: 50)
 */
export function useTreasures(limit: number = 50) {
  const { nostr } = useNostr();

  return useQuery({
    queryKey: ['treasures', limit],
    queryFn: async (c) => {
      const signal = AbortSignal.any([c.signal, AbortSignal.timeout(5000)]);
      
      // Query for geocache listing events (kind 37516)
      const events = await nostr.query(
        [{ kinds: [37516], limit }],
        { signal }
      );

      // Filter and validate events
      const validEvents = events.filter(validateTreasureEvent);

      // Sort by created_at (newest first)
      return validEvents.sort((a, b) => b.created_at - a.created_at);
    },
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchInterval: 60000, // Refetch every minute to catch new treasures
  });
}
