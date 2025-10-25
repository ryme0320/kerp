import { NextRequest, NextResponse } from 'next/server';
import { YouTubeAPI, validateApiKey } from '@/lib/youtube';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const videoId = searchParams.get('videoId');
    const maxResults = searchParams.get('maxResults');

    if (!videoId) {
      return NextResponse.json(
        { error: 'videoId parameter is required' },
        { status: 400 }
      );
    }

    const apiKey = validateApiKey(process.env.YOUTUBE_API_KEY);
    const youtube = new YouTubeAPI(apiKey);

    const comments = await youtube.getVideoComments(
      videoId,
      maxResults ? parseInt(maxResults) : 100
    );

    return NextResponse.json(comments);
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch comments' },
      { status: 500 }
    );
  }
}
