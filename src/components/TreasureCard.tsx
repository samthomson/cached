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
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-200 hover:border-indigo-300 dark:hover:border-indigo-700 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
      <CardContent className="p-3">
        <div className="flex gap-3">
          {/* Image thumbnail - small square with placeholder */}
          <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0 ring-1 ring-slate-200 dark:ring-slate-700">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-100 via-indigo-100 to-violet-100 dark:from-blue-900/30 dark:via-indigo-900/30 dark:to-violet-900/30">
                <MapPin className="h-8 w-8 text-indigo-500 dark:text-indigo-400" />
              </div>
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-sm line-clamp-1 text-slate-900 dark:text-slate-100">{title}</h3>
              {difficulty && (
                <Badge variant="outline" className="text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-700 flex-shrink-0">
                  {difficulty}
                </Badge>
              )}
            </div>

            {event.content && (
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                {event.content}
              </p>
            )}

            {/* Location */}
            {locationName && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-indigo-600 dark:text-indigo-400 flex-shrink-0" />
                <span className="text-xs text-slate-600 dark:text-slate-400 truncate">
                  {locationName}
                </span>
              </div>
            )}

            {/* Date and Author */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2 min-w-0 text-xs text-slate-600 dark:text-slate-400">
                <Calendar className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">
                  {formattedDate} ({relativeTime})
                </span>
              </div>

              <a
                href={treasuresUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex-shrink-0"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Author */}
            <div className="flex items-center gap-1.5">
              <Avatar className="h-4 w-4 flex-shrink-0 ring-1 ring-slate-200 dark:ring-slate-700">
                <AvatarImage src={profileImage} alt={displayName} />
                <AvatarFallback className="bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 text-[10px]">
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-slate-600 dark:text-slate-400 truncate">{displayName}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
