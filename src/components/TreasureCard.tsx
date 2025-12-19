import type { NostrEvent, NostrMetadata } from '@nostrify/nostrify';
import { useAuthor } from '@/hooks/useAuthor';
import { genUserName } from '@/lib/genUserName';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { MapPin, Calendar, ExternalLink } from 'lucide-react';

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

  // Create treasures.to URL
  const treasuresUrl = `https://treasures.to/treasure/${dTag}`;

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-2 hover:border-amber-400">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Avatar className="h-10 w-10 ring-2 ring-amber-200">
              <AvatarImage src={profileImage} alt={displayName} />
              <AvatarFallback className="bg-amber-100 text-amber-800">
                {displayName.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{displayName}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Calendar className="h-3 w-3" />
                <span>{formattedDate}</span>
              </div>
            </div>
          </div>
          {difficulty && (
            <Badge variant="outline" className="ml-2 bg-amber-50 text-amber-700 border-amber-300">
              {difficulty}
            </Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-3 pb-4">
        {imageUrl && (
          <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-100">
            <img 
              src={imageUrl} 
              alt={title}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            />
          </div>
        )}

        <div>
          <h3 className="font-bold text-lg mb-1 line-clamp-2">{title}</h3>
          {event.content && (
            <p className="text-sm text-muted-foreground line-clamp-3 whitespace-pre-wrap break-words">
              {event.content}
            </p>
          )}
        </div>

        {(location || geohash) && (
          <div className="flex items-start gap-2 text-sm">
            <MapPin className="h-4 w-4 text-amber-600 mt-0.5 flex-shrink-0" />
            <span className="text-muted-foreground line-clamp-1">
              {location || geohash}
            </span>
          </div>
        )}

        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((category, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {category}
              </Badge>
            ))}
          </div>
        )}

        <a
          href={treasuresUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-700 hover:text-amber-800 hover:underline transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          View on treasures.to
        </a>
      </CardContent>
    </Card>
  );
}
