import { NextRequest, NextResponse } from 'next/server';
import { YouTubeAPI, validateApiKey } from '@/lib/youtube';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const channelId = searchParams.get('channelId');
    const query = searchParams.get('query');

    const apiKey = validateApiKey(process.env.YOUTUBE_API_KEY);
    const youtube = new YouTubeAPI(apiKey);

    // 채널 ID로 조회
    if (channelId) {
      const channel = await youtube.getChannelById(channelId);
      return NextResponse.json(channel);
    }

    // 채널 검색
    if (query) {
      const channels = await youtube.searchChannel(query);
      return NextResponse.json(channels);
    }

    return NextResponse.json(
      { error: 'channelId or query parameter is required' },
      { status: 400 }
    );
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch channel data' },
      { status: 500 }
    );
  }
}
