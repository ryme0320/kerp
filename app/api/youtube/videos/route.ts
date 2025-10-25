import { NextRequest, NextResponse } from 'next/server';
import { YouTubeAPI, validateApiKey } from '@/lib/youtube';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const channelId = searchParams.get('channelId');
    const maxResults = searchParams.get('maxResults');

    if (!channelId) {
      return NextResponse.json(
        { error: 'channelId parameter is required' },
        { status: 400 }
      );
    }

    const apiKey = validateApiKey(process.env.YOUTUBE_API_KEY);
    const youtube = new YouTubeAPI(apiKey);

    const videos = await youtube.getChannelVideos(
      channelId,
      maxResults ? parseInt(maxResults) : 50
    );

    return NextResponse.json(videos);
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch videos' },
      { status: 500 }
    );
  }
}
