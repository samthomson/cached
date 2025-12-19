import type { NostrEvent, NostrMetadata } from '@nostrify/nostrify';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { decode } from 'ngeohash';
import { useState, useEffect } from 'react';
import { nip19 } from 'nostr-tools';

interface TreasureCardProps {
  event: NostrEvent;
}

export function TreasureCard({ event }: TreasureCardProps) {
  const author = useAuthor(event.pubkey);
  const metadata: NostrMetadata | undefined = author.data?.metadata;
  const [locationName, setLocationName] = useState<string>('');

  // Extract treasure data from tags
  const dTag = event.tags.find(([name]) => name === 'd')?.[1] || '';
  const title = event.tags.find(([name]) => name === 'name')?.[1] || event.tags.find(([name]) => name === 'title')?.[1] || 'Untitled Treasure';
  const location = event.tags.find(([name]) => name === 'location')?.[1] || '';
  const geohash = event.tags.find(([name]) => name === 'g')?.[1] || '';
  const difficulty = event.tags.find(([name]) => name === 'D')?.[1] || event.tags.find(([name]) => name === 'difficulty')?.[1] || '';
  const size = event.tags.find(([name]) => name === 'S')?.[1] || '';
  const imageUrl = event.tags.find(([name]) => name === 'image')?.[1] || '';

  // Get category tags (t tags)
  const categories = event.tags
    .filter(([name]) => name === 't')
    .map(([_, value]) => value)
    .filter(Boolean);

  const displayName = metadata?.display_name || metadata?.name || genUserName(event.pubkey);
  const profileImage = metadata?.picture;

  // Format timestamp
  const date = new Date(event.created_at * 1000);
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const relativeTime = formatDistanceToNow(date, { addSuffix: true });

  // Reverse geocode the geohash to get location
  useEffect(() => {
    if (geohash) {
      const { latitude, longitude } = decode(geohash);

      // Use OpenStreetMap Nominatim for reverse geocoding
      fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`, {
        headers: {
          'User-Agent': 'TreasureFeed/1.0'
        }
      })
        .then(res => res.json())
        .then(data => {
          const address = data.address || {};
          const city = address.city || address.town || address.village || address.suburb || '';
          const country = address.country || '';

          if (city && country) {
            setLocationName(`${city}, ${country}`);
          } else if (country) {
            setLocationName(country);
          } else if (city) {
            setLocationName(city);
          }
        })
        .catch(() => {
          // Silently fail - location just won't show
        });
    } else if (location) {
      setLocationName(location);
    }
  }, [geohash, location]);

  // Get relay hints from the event tags
  const relayHints = event.tags
    .filter(([name]) => name === 'r')
    .map(([_, relay]) => relay)
    .filter(Boolean);

  // Create naddr for the geocache
  const naddr = nip19.naddrEncode({
    pubkey: event.pubkey,
    kind: 37516,
    identifier: dTag,
    relays: relayHints.length > 0 ? relayHints : undefined
  });

  // Create treasures.to URL with naddr
  const treasuresUrl = `https://treasures.to/${naddr}`;

  return (
    <Card className="overflow-hidden hover:border-green-500 dark:hover:border-green-600 transition-colors">
      <CardContent className="p-3">
        <div className="flex gap-3">
          {/* Image thumbnail - small square with placeholder */}
          <div className="relative w-20 h-20 rounded overflow-hidden bg-neutral-100 dark:bg-neutral-800 flex-shrink-0">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-neutral-200 dark:bg-neutral-700">
                <MapPin className="h-8 w-8 text-neutral-400 dark:text-neutral-500" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-sm line-clamp-1 text-neutral-900 dark:text-neutral-100">{title}</h3>
              {difficulty && (
                <Badge variant="outline" className="text-xs flex-shrink-0 border-green-600 text-green-700 dark:border-green-500 dark:text-green-400">
                  {difficulty}
                </Badge>
              )}
            </div>

            {event.content && (
              <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-2">
                {event.content}
              </p>
            )}

            {/* Location */}
            {locationName && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-green-600 dark:text-green-500 flex-shrink-0" />
                <span className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
                  {locationName}
                </span>
              </div>
            )}

            {/* Date and Author */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2 min-w-0 text-xs text-neutral-500 dark:text-neutral-500">
                <Calendar className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">
                  {formattedDate} ({relativeTime})
                </span>
              </div>

              <a
                href={treasuresUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-400 hover:underline flex-shrink-0"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Author */}
            <div className="flex items-center gap-1.5">
              <Avatar className="h-4 w-4 flex-shrink-0">
                <AvatarImage src={profileImage} alt={displayName} />
                <AvatarFallback className="bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-[10px]">
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-neutral-600 dark:text-neutral-400 truncate">{displayName}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
