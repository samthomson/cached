import type { NostrEvent, NostrMetadata } from '@nostrify/nostrify';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface TreasureCardProps {
  event: NostrEvent;
}

export function TreasureCard({ event }: TreasureCardProps) {
  const author = useAuthor(event.pubkey);
  const metadata: NostrMetadata | undefined = author.data?.metadata;

  // Extract treasure data from tags
  const dTag = event.tags.find(([name]) => name === 'd')?.[1] || '';
  const title = event.tags.find(([name]) => name === 'title')?.[1] || 'Untitled Treasure';
  const location = event.tags.find(([name]) => name === 'location')?.[1] || '';
  const geohash = event.tags.find(([name]) => name === 'g')?.[1] || '';
  const difficulty = event.tags.find(([name]) => name === 'difficulty')?.[1] || '';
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

  // Extract location info - try to parse country and city from location tag
  const locationParts = location.split(',').map(s => s.trim()).filter(Boolean);
  let city = '';
  let country = '';

  if (locationParts.length >= 2) {
    // Assume format like "City, Country" or "City, State, Country"
    country = locationParts[locationParts.length - 1];
    city = locationParts[0];
  } else if (locationParts.length === 1) {
    country = locationParts[0];
  }

  // Create treasures.to URL
  const treasuresUrl = `https://treasures.to/treasure/${dTag}`;

  return (
    <Card className="overflow-hidden hover:shadow-md transition-all duration-200 hover:border-amber-300">
      <CardContent className="p-3">
        <div className="flex gap-3">
          {/* Image thumbnail - small square */}
          {imageUrl && (
            <div className="relative w-20 h-20 rounded overflow-hidden bg-gray-100 flex-shrink-0">
              <img
                src={imageUrl}
                alt={title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-semibold text-sm line-clamp-1">{title}</h3>
              {difficulty && (
                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-300 flex-shrink-0">
                  {difficulty}
                </Badge>
              )}
            </div>

            {event.content && (
              <p className="text-xs text-muted-foreground line-clamp-2">
                {event.content}
              </p>
            )}

            {/* Location */}
            {(city || country) && (
              <div className="flex items-center gap-1.5">
                <MapPin className="h-3 w-3 text-amber-600 flex-shrink-0" />
                <span className="text-xs text-muted-foreground truncate">
                  {city && country ? `${city}, ${country}` : city || country}
                </span>
              </div>
            )}

            {/* Date and Author */}
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <div className="flex items-center gap-2 min-w-0 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">
                  {formattedDate} ({relativeTime})
                </span>
              </div>

              <a
                href={treasuresUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 flex-shrink-0"
              >
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {/* Author */}
            <div className="flex items-center gap-1.5">
              <Avatar className="h-4 w-4 flex-shrink-0">
                <AvatarImage src={profileImage} alt={displayName} />
                <AvatarFallback className="bg-amber-100 text-amber-800 text-[10px]">
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs text-muted-foreground truncate">{displayName}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
