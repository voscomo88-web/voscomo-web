/**
 * Safe video embed resolver for YouTube, Vimeo, Google Drive, and direct MP4/local video paths.
 * Pure, dependency-free helper suitable for unit testing with node:test.
 */

export type VideoEmbedResult =
  | { kind: 'iframe'; provider: 'youtube' | 'vimeo' | 'gdrive'; embedUrl: string }
  | { kind: 'video'; provider: 'direct'; src: string }
  | { kind: 'invalid' };

const YOUTUBE_ID_RE = /^[a-zA-Z0-9_-]{11}$/;
const VIMEO_ID_RE = /^\d{6,14}$/;
const GDRIVE_ID_RE = /^[a-zA-Z0-9_-]{15,80}$/;

function isSafeLocalVideoPath(raw: string): boolean {
  if (!raw.startsWith('/') || raw.startsWith('//')) return false;
  if (raw.includes('..') || raw.includes('\\') || /[\u0000-\u001F\u007F]/.test(raw)) return false;
  return true;
}

export function resolveVideoEmbed(
  rawUrl: string | undefined | null,
  options: { autoplay?: boolean } = {},
): VideoEmbedResult {
  if (typeof rawUrl !== 'string') return { kind: 'invalid' };
  const trimmed = rawUrl.trim();
  if (!trimmed || /[\u0000-\u001F\u007F]/.test(trimmed)) return { kind: 'invalid' };

  if (isSafeLocalVideoPath(trimmed)) {
    return { kind: 'video', provider: 'direct', src: trimmed };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { kind: 'invalid' };
  }

  if (parsed.protocol !== 'https:') {
    return { kind: 'invalid' };
  }

  const host = parsed.hostname.toLowerCase();
  const autoplay = options.autoplay ? '1' : '0';

  // YouTube (youtube.com, www.youtube.com, m.youtube.com, youtube-nocookie.com, youtu.be)
  if (host === 'youtu.be') {
    const id = parsed.pathname.replace(/^\/+/, '').split('/')[0] ?? '';
    if (YOUTUBE_ID_RE.test(id)) {
      return {
        kind: 'iframe',
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=${autoplay}&rel=0&modestbranding=1`,
      };
    }
    return { kind: 'invalid' };
  }

  if (
    host === 'youtube.com' ||
    host === 'www.youtube.com' ||
    host === 'm.youtube.com' ||
    host === 'youtube-nocookie.com' ||
    host === 'www.youtube-nocookie.com'
  ) {
    let id = parsed.searchParams.get('v') ?? '';
    if (!id) {
      const embedMatch = parsed.pathname.match(/^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{11})/);
      if (embedMatch) id = embedMatch[1];
    }
    if (YOUTUBE_ID_RE.test(id)) {
      return {
        kind: 'iframe',
        provider: 'youtube',
        embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=${autoplay}&rel=0&modestbranding=1`,
      };
    }
    return { kind: 'invalid' };
  }

  // Vimeo (vimeo.com/<id> or player.vimeo.com/video/<id>)
  if (host === 'vimeo.com' || host === 'www.vimeo.com' || host === 'player.vimeo.com') {
    const vimeoMatch = parsed.pathname.match(/^(?:\/video)?\/(\d{6,14})/);
    if (vimeoMatch && VIMEO_ID_RE.test(vimeoMatch[1])) {
      return {
        kind: 'iframe',
        provider: 'vimeo',
        embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=${autoplay}&dnt=1`,
      };
    }
    return { kind: 'invalid' };
  }

  // Google Drive (drive.google.com/file/d/<id>/view or ?id=<id>)
  if (host === 'drive.google.com') {
    const pathMatch = parsed.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]{15,80})/);
    const driveId = pathMatch?.[1] ?? parsed.searchParams.get('id') ?? '';
    if (GDRIVE_ID_RE.test(driveId)) {
      return {
        kind: 'iframe',
        provider: 'gdrive',
        embedUrl: `https://drive.google.com/file/d/${driveId}/preview`,
      };
    }
    return { kind: 'invalid' };
  }

  // Direct HTTPS video asset
  if (/\.(mp4|webm|mov|m3u8)(\?|#|$)/i.test(parsed.pathname + parsed.search)) {
    return { kind: 'video', provider: 'direct', src: parsed.toString() };
  }

  return { kind: 'invalid' };
}
