/** Extract YouTube video id (watch, youtu.be, shorts, embed, playlists). */
export function extractYoutubeVideoId(input: string): string | null {
  const s = input.trim();
  if (!s) return null;
  try {
    const u = new URL(s);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      return id?.length === 11 ? id : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const v = u.searchParams.get('v');
      if (v && /^[\w-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const i = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p)
      );
      if (i >= 0 && parts[i + 1] && /^[\w-]{11}$/.test(parts[i + 1])) {
        return parts[i + 1];
      }
    }
  } catch {
    /* not absolute URL */
  }
  const m = s.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|shorts\/|live\/|v\/|watch\?.*v=))([\w-]{11})/
  );
  return m?.[1] ?? null;
}

export function youtubeThumbnailUrl(
  videoId: string,
  quality: 'default' | 'mq' | 'hq' | 'max' = 'mq'
): string {
  const map = {
    default: 'default',
    mq: 'mqdefault',
    hq: 'hqdefault',
    max: 'maxresdefault',
  } as const;
  return `https://img.youtube.com/vi/${videoId}/${map[quality]}.jpg`;
}
