import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { extractYoutubeVideoId, youtubeThumbnailUrl } from '@/lib/youtube';
import { cn } from '@/lib/utils';

type Props = {
  url: string;
  className?: string;
};

export function YoutubeThumbLink({ url, className }: Props) {
  const [broken, setBroken] = useState(false);
  const trimmed = url.trim();
  if (!trimmed) return <span className="text-muted-foreground">—</span>;

  const videoId = extractYoutubeVideoId(trimmed);
  if (!videoId || broken) {
    return (
      <a
        href={trimmed}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'inline-flex max-w-[200px] items-center gap-1 text-sm text-[#1a7a5e] underline-offset-2 hover:underline',
          className
        )}
      >
        <ExternalLink className="size-3.5 shrink-0" />
        <span className="truncate">{trimmed}</span>
      </a>
    );
  }

  const thumb = youtubeThumbnailUrl(videoId, 'mq');

  return (
    <a
      href={trimmed}
      target="_blank"
      rel="noopener noreferrer"
      title="Mở trên YouTube"
      className={cn(
        'group relative block w-[112px] shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 shadow-sm outline-none ring-[#2ec99e] ring-offset-2 transition hover:opacity-95 focus-visible:ring-2',
        className
      )}
    >
      <span className="sr-only">Xem video YouTube</span>
      <img
        src={thumb}
        alt=""
        width={112}
        height={63}
        className="aspect-video h-auto w-full object-cover"
        loading="lazy"
        onError={() => setBroken(true)}
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition group-hover:opacity-100">
        <ExternalLink className="size-6 text-white drop-shadow" aria-hidden />
      </span>
    </a>
  );
}
