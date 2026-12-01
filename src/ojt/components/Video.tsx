// Videos behind their poster, shared by the ads, the demo reel and the systems' spotlight.
import { Play } from "lucide-react";
import { useState, type ReactNode } from "react";

/** The YouTube video id from any kind of link (share, watch, Shorts, embed), or "" if it isn't a YouTube link. */
export function youtubeId(url: string) {
  return url.match(/(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:shorts\/|embed\/|live\/|watch\?(?:.*&)?v=))([\w-]{11})/)?.[1] ?? "";
}

/** The Instagram post id from a reel or post link (share-tracking parameters are ignored), or "". */
export function instagramId(url: string) {
  return url.match(/instagram\.com\/(?:reels?|p|tv)\/([\w-]+)/)?.[1] ?? "";
}

/** Where a video link plays, for "On Instagram ↗"-style links. */
export function videoHost(url: string) {
  if (/instagram\.com/.test(url)) return "Instagram";
  if (/youtu\.?be/.test(url)) return "YouTube";
  return "";
}

/**
 * A video behind its poster: nothing loads from YouTube or Instagram (or downloads) until play is pressed, so the
 * page stays light. YouTube plays in privacy-enhanced mode (youtube-nocookie.com).
 */
export default function VideoPlayer({
  video,
  title,
  poster,
  playAt = "top-1/2",
}: {
  video: string;
  title: string;
  poster: ReactNode;
  playAt?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const id = youtubeId(video);
  const ig = instagramId(video);
  if (!playing) {
    return (
      <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 block size-full text-left" aria-label={`Play ${title}`}>
        {poster}
        <span
          className={`absolute left-1/2 ${playAt} grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold-hi text-ink shadow-[0_0_40px_rgb(241_220_154/0.45)] transition-transform duration-200 group-hover:scale-110`}
        >
          <Play className="ml-1 size-7" aria-hidden="true" />
        </span>
      </button>
    );
  }
  if (id) {
    return (
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 size-full border-0 bg-black"
      />
    );
  }
  if (ig) {
    // The company's own post. Instagram's embed has no autoplay, so it opens ready to play.
    return (
      <iframe
        src={`https://www.instagram.com/reel/${ig}/embed/`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="absolute inset-0 size-full border-0 bg-white"
      />
    );
  }
  return <video src={video} controls autoPlay playsInline className="absolute inset-0 size-full bg-black" aria-label={title} />;
}
