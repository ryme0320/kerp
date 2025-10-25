import { NextRequest, NextResponse } from 'next/server';
import { YouTubeAPI, validateApiKey } from '@/lib/youtube';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const channelIds = searchParams.get('channelIds');

    if (!channelIds) {
      return NextResponse.json(
        { error: 'channelIds parameter is required (comma-separated)' },
        { status: 400 }
      );
    }

    const apiKey = validateApiKey(process.env.YOUTUBE_API_KEY);
    const youtube = new YouTubeAPI(apiKey);

    const channelIdArray = channelIds.split(',').map(id => id.trim());
    const channels = await youtube.getMultipleChannels(channelIdArray);

    return NextResponse.json(channels);
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch channels for comparison' },
      { status: 500 }
    );
  }
}
