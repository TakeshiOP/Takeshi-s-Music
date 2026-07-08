export interface Track {
  /** YouTube video ID — used as the unique key everywhere. */
  id: string;
  title: string;
  /** YouTube channel title. Surfaced to the user as the "artist". */
  artist: string;
  thumbnail: string;
  /** Length in seconds. 0 when the duration lookup hasn't completed. */
  duration: number;
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: number;
  coverTrackId?: string;
  description?: string;
}

export interface RecentlyPlayedEntry {
  trackId: string;
  playedAt: number;
}

export interface YTSearchItem {
  id: { videoId?: string };
  snippet: {
    title: string;
    channelTitle: string;
    thumbnails: {
      default?: { url: string };
      medium?: { url: string };
      high?: { url: string };
    };
  };
  contentDetails?: {
    // ISO 8601 e.g. "PT3M42S"
    duration?: string;
  };
}

export interface YTSearchResponse {
  items: YTSearchItem[];
  nextPageToken?: string;
}

export interface YTVideoItem {
  id: string;
  contentDetails: { duration: string };
}