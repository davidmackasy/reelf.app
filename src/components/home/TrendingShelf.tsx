"use client";

interface TrendingVideo {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoPath: string;
}

interface TrendingShelfProps {
  videos: TrendingVideo[];
  selectedId?: string | null;
  onSelect: (video: TrendingVideo) => void;
}

export function TrendingShelf({ videos, selectedId, onSelect }: TrendingShelfProps) {
  if (videos.length === 0) return null;

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-lg font-semibold">Trending on TikTok</h2>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {videos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => onSelect(video)}
            className={`group flex-shrink-0 overflow-hidden rounded-[var(--radius-md)] border-2 transition-all ${
              selectedId === video.id
                ? "border-primary shadow-hover"
                : "border-transparent shadow-card hover:shadow-hover"
            }`}
          >
            <div className="relative h-40 w-28 bg-border">
              <video
                src={video.thumbnailUrl}
                className="h-full w-full object-cover"
                muted
                playsInline
                preload="metadata"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-2">
                <p className="truncate text-left text-xs text-white">{video.title}</p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
