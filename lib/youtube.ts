import axios from 'axios';
import { ChannelStats, VideoStats, CommentData } from './types';

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';

export class YouTubeAPI {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  // 채널 ID로 채널 정보 가져오기
  async getChannelById(channelId: string): Promise<ChannelStats | null> {
    try {
      const response = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
        params: {
          key: this.apiKey,
          id: channelId,
          part: 'snippet,statistics,brandingSettings',
        },
      });

      if (response.data.items && response.data.items.length > 0) {
        const item = response.data.items[0];
        return {
          id: item.id,
          title: item.snippet.title,
          description: item.snippet.description,
          customUrl: item.snippet.customUrl,
          publishedAt: item.snippet.publishedAt,
          thumbnails: {
            default: item.snippet.thumbnails.default.url,
            medium: item.snippet.thumbnails.medium.url,
            high: item.snippet.thumbnails.high.url,
          },
          statistics: {
            viewCount: item.statistics.viewCount,
            subscriberCount: item.statistics.subscriberCount,
            videoCount: item.statistics.videoCount,
          },
          brandingSettings: item.brandingSettings,
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching channel:', error);
      throw error;
    }
  }

  // 채널 이름으로 검색
  async searchChannel(query: string): Promise<{ id: string; title: string; thumbnail: string; description: string }[]> {
    try {
      const response = await axios.get(`${YOUTUBE_API_BASE}/search`, {
        params: {
          key: this.apiKey,
          q: query,
          type: 'channel',
          part: 'snippet',
          maxResults: 10,
        },
      });

      return response.data.items.map((item: any) => ({
        id: item.snippet.channelId,
        title: item.snippet.title,
        thumbnail: item.snippet.thumbnails.medium.url,
        description: item.snippet.description,
      }));
    } catch (error) {
      console.error('Error searching channels:', error);
      throw error;
    }
  }

  // 채널의 비디오 목록 가져오기
  async getChannelVideos(channelId: string, maxResults: number = 50): Promise<VideoStats[]> {
    try {
      // 먼저 채널의 업로드 플레이리스트 ID를 가져옵니다
      const channelResponse = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
        params: {
          key: this.apiKey,
          id: channelId,
          part: 'contentDetails',
        },
      });

      if (!channelResponse.data.items || channelResponse.data.items.length === 0) {
        return [];
      }

      const uploadsPlaylistId = channelResponse.data.items[0].contentDetails.relatedPlaylists.uploads;

      // 플레이리스트에서 비디오 ID 목록 가져오기
      const playlistResponse = await axios.get(`${YOUTUBE_API_BASE}/playlistItems`, {
        params: {
          key: this.apiKey,
          playlistId: uploadsPlaylistId,
          part: 'contentDetails',
          maxResults: maxResults,
        },
      });

      const videoIds = playlistResponse.data.items
        .map((item: any) => item.contentDetails.videoId)
        .join(',');

      // 비디오 상세 정보 가져오기
      const videosResponse = await axios.get(`${YOUTUBE_API_BASE}/videos`, {
        params: {
          key: this.apiKey,
          id: videoIds,
          part: 'snippet,statistics,contentDetails',
        },
      });

      return videosResponse.data.items.map((item: any) => ({
        id: item.id,
        title: item.snippet.title,
        description: item.snippet.description,
        publishedAt: item.snippet.publishedAt,
        thumbnails: {
          default: item.snippet.thumbnails.default.url,
          medium: item.snippet.thumbnails.medium.url,
          high: item.snippet.thumbnails.high.url,
        },
        statistics: {
          viewCount: item.statistics.viewCount || '0',
          likeCount: item.statistics.likeCount || '0',
          commentCount: item.statistics.commentCount || '0',
        },
        tags: item.snippet.tags || [],
        duration: item.contentDetails.duration,
        channelTitle: item.snippet.channelTitle,
      }));
    } catch (error) {
      console.error('Error fetching channel videos:', error);
      throw error;
    }
  }

  // 비디오의 댓글 가져오기
  async getVideoComments(videoId: string, maxResults: number = 100): Promise<CommentData[]> {
    try {
      const response = await axios.get(`${YOUTUBE_API_BASE}/commentThreads`, {
        params: {
          key: this.apiKey,
          videoId: videoId,
          part: 'snippet',
          maxResults: maxResults,
          order: 'relevance',
        },
      });

      return response.data.items.map((item: any) => {
        const comment = item.snippet.topLevelComment.snippet;
        return {
          id: item.id,
          authorDisplayName: comment.authorDisplayName,
          authorProfileImageUrl: comment.authorProfileImageUrl,
          textDisplay: comment.textDisplay,
          likeCount: comment.likeCount,
          publishedAt: comment.publishedAt,
          replyCount: item.snippet.totalReplyCount,
        };
      });
    } catch (error) {
      console.error('Error fetching video comments:', error);
      throw error;
    }
  }

  // 여러 채널의 정보를 한번에 가져오기 (비교용)
  async getMultipleChannels(channelIds: string[]): Promise<ChannelStats[]> {
    try {
      const response = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
        params: {
          key: this.apiKey,
          id: channelIds.join(','),
          part: 'snippet,statistics,brandingSettings',
        },
      });

      return response.data.items.map((item: any) => ({
        id: item.id,
        title: item.snippet.title,
        description: item.snippet.description,
        customUrl: item.snippet.customUrl,
        publishedAt: item.snippet.publishedAt,
        thumbnails: {
          default: item.snippet.thumbnails.default.url,
          medium: item.snippet.thumbnails.medium.url,
          high: item.snippet.thumbnails.high.url,
        },
        statistics: {
          viewCount: item.statistics.viewCount,
          subscriberCount: item.statistics.subscriberCount,
          videoCount: item.statistics.videoCount,
        },
        brandingSettings: item.brandingSettings,
      }));
    } catch (error) {
      console.error('Error fetching multiple channels:', error);
      throw error;
    }
  }
}

// API 키 검증
export function validateApiKey(apiKey: string | undefined): string {
  if (!apiKey) {
    throw new Error('YouTube API key is not configured. Please set YOUTUBE_API_KEY in your .env file.');
  }
  return apiKey;
}
