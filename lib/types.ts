export interface ChannelStats {
  id: string;
  title: string;
  description: string;
  customUrl?: string;
  publishedAt: string;
  thumbnails: {
    default: string;
    medium: string;
    high: string;
  };
  statistics: {
    viewCount: string;
    subscriberCount: string;
    videoCount: string;
  };
  brandingSettings?: {
    channel?: {
      keywords?: string;
    };
  };
}

export interface VideoStats {
  id: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnails: {
    default: string;
    medium: string;
    high: string;
  };
  statistics: {
    viewCount: string;
    likeCount: string;
    commentCount: string;
  };
  tags?: string[];
  duration: string;
  channelTitle: string;
}

export interface CommentData {
  id: string;
  authorDisplayName: string;
  authorProfileImageUrl: string;
  textDisplay: string;
  likeCount: number;
  publishedAt: string;
  replyCount: number;
}

export interface ChannelGrowth {
  date: string;
  subscribers: number;
  views: number;
  videos: number;
}

export interface KeywordAnalysis {
  keyword: string;
  count: number;
  videos: string[];
}

export interface TagAnalysis {
  tag: string;
  count: number;
  avgViews: number;
  avgLikes: number;
}
