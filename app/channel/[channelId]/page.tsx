'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ChannelStats, VideoStats, CommentData } from '@/lib/types';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, parseISO } from 'date-fns';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function ChannelPage() {
  const params = useParams();
  const channelId = params.channelId as string;

  const [channel, setChannel] = useState<ChannelStats | null>(null);
  const [videos, setVideos] = useState<VideoStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'videos' | 'comments' | 'tags'>('overview');
  const [selectedVideo, setSelectedVideo] = useState<VideoStats | null>(null);
  const [comments, setComments] = useState<CommentData[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    loadChannelData();
  }, [channelId]);

  const loadChannelData = async () => {
    try {
      setLoading(true);
      setError('');

      // 채널 정보 로드
      const channelResponse = await fetch(`/api/youtube/channel?channelId=${channelId}`);
      const channelData = await channelResponse.json();

      if (!channelResponse.ok) {
        throw new Error(channelData.error || 'Failed to load channel');
      }

      setChannel(channelData);

      // 비디오 정보 로드
      const videosResponse = await fetch(`/api/youtube/videos?channelId=${channelId}&maxResults=50`);
      const videosData = await videosResponse.json();

      if (!videosResponse.ok) {
        throw new Error(videosData.error || 'Failed to load videos');
      }

      setVideos(videosData);
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = async (videoId: string) => {
    try {
      setLoadingComments(true);
      const response = await fetch(`/api/youtube/comments?videoId=${videoId}&maxResults=100`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to load comments');
      }

      setComments(data);
    } catch (err: any) {
      console.error('Error loading comments:', err);
      setComments([]);
    } finally {
      setLoadingComments(false);
    }
  };

  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">데이터를 불러오는 중...</p>
        </div>
      </div>
    );
  }

  if (error || !channel) {
    return (
      <div className="card max-w-2xl mx-auto">
        <div className="text-center text-red-600 dark:text-red-400">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h2 className="text-2xl font-bold mb-2">오류 발생</h2>
          <p>{error || '채널 정보를 불러올 수 없습니다'}</p>
        </div>
      </div>
    );
  }

  // 비디오 통계 계산
  const topVideos = [...videos]
    .sort((a, b) => parseInt(b.statistics.viewCount) - parseInt(a.statistics.viewCount))
    .slice(0, 10);

  const recentVideos = [...videos]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 10);

  const totalViews = videos.reduce((sum, v) => sum + parseInt(v.statistics.viewCount), 0);
  const totalLikes = videos.reduce((sum, v) => sum + parseInt(v.statistics.likeCount), 0);
  const avgViews = videos.length > 0 ? Math.round(totalViews / videos.length) : 0;
  const avgLikes = videos.length > 0 ? Math.round(totalLikes / videos.length) : 0;

  // 태그 분석
  const tagCounts = new Map<string, number>();
  const tagStats = new Map<string, { views: number[]; likes: number[] }>();

  videos.forEach(video => {
    if (video.tags) {
      video.tags.forEach(tag => {
        tagCounts.set(tag, (tagCounts.get(tag) || 0) + 1);

        const stats = tagStats.get(tag) || { views: [], likes: [] };
        stats.views.push(parseInt(video.statistics.viewCount));
        stats.likes.push(parseInt(video.statistics.likeCount));
        tagStats.set(tag, stats);
      });
    }
  });

  const topTags = Array.from(tagCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([tag, count]) => {
      const stats = tagStats.get(tag)!;
      const avgViews = stats.views.reduce((a, b) => a + b, 0) / stats.views.length;
      const avgLikes = stats.likes.reduce((a, b) => a + b, 0) / stats.likes.length;
      return {
        tag,
        count,
        avgViews: Math.round(avgViews),
        avgLikes: Math.round(avgLikes),
      };
    });

  // 시간별 업로드 추이
  const videosByMonth = videos.reduce((acc, video) => {
    const date = format(parseISO(video.publishedAt), 'yyyy-MM');
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const uploadTrend = Object.entries(videosByMonth)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-12)
    .map(([date, count]) => ({
      month: date,
      videos: count,
    }));

  // 조회수 분포
  const viewRanges = [
    { range: '0-1K', min: 0, max: 1000, count: 0 },
    { range: '1K-10K', min: 1000, max: 10000, count: 0 },
    { range: '10K-100K', min: 10000, max: 100000, count: 0 },
    { range: '100K-1M', min: 100000, max: 1000000, count: 0 },
    { range: '1M+', min: 1000000, max: Infinity, count: 0 },
  ];

  videos.forEach(video => {
    const views = parseInt(video.statistics.viewCount);
    const range = viewRanges.find(r => views >= r.min && views < r.max);
    if (range) range.count++;
  });

  return (
    <div className="max-w-7xl mx-auto">
      {/* Channel Header */}
      <div className="card mb-8">
        <div className="flex items-start gap-6">
          <img
            src={channel.thumbnails.high}
            alt={channel.title}
            className="w-32 h-32 rounded-full"
          />
          <div className="flex-grow">
            <h1 className="text-3xl font-bold mb-2">{channel.title}</h1>
            {channel.customUrl && (
              <p className="text-gray-600 dark:text-gray-400 mb-2">@{channel.customUrl}</p>
            )}
            <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-3">
              {channel.description}
            </p>
            <div className="flex gap-8">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">구독자</p>
                <p className="text-2xl font-bold">{formatNumber(channel.statistics.subscriberCount)}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">총 조회수</p>
                <p className="text-2xl font-bold">{formatNumber(channel.statistics.viewCount)}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">비디오</p>
                <p className="text-2xl font-bold">{formatNumber(channel.statistics.videoCount)}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">개설일</p>
                <p className="text-lg font-semibold">{format(parseISO(channel.publishedAt), 'yyyy-MM-dd')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'overview'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            개요
          </button>
          <button
            onClick={() => setActiveTab('videos')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'videos'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            비디오 분석
          </button>
          <button
            onClick={() => setActiveTab('comments')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'comments'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            댓글 분석
          </button>
          <button
            onClick={() => setActiveTab('tags')}
            className={`px-4 py-2 font-semibold transition-colors ${
              activeTab === 'tags'
                ? 'text-blue-600 border-b-2 border-blue-600'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
          >
            태그 분석
          </button>
        </div>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="card">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">평균 조회수</p>
              <p className="text-3xl font-bold text-blue-600">{formatNumber(avgViews)}</p>
            </div>
            <div className="card">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">평균 좋아요</p>
              <p className="text-3xl font-bold text-green-600">{formatNumber(avgLikes)}</p>
            </div>
            <div className="card">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">총 비디오 조회수</p>
              <p className="text-3xl font-bold text-purple-600">{formatNumber(totalViews)}</p>
            </div>
            <div className="card">
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">참여율</p>
              <p className="text-3xl font-bold text-orange-600">
                {totalViews > 0 ? ((totalLikes / totalViews) * 100).toFixed(2) : 0}%
              </p>
            </div>
          </div>

          {/* Upload Trend Chart */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">월별 업로드 추이</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={uploadTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="videos" stroke="#8884d8" name="업로드 수" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* View Distribution */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">조회수 분포</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={viewRanges}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" name="비디오 수" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Top Videos */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">인기 비디오 Top 10</h2>
            <div className="space-y-4">
              {topVideos.map((video, index) => (
                <div key={video.id} className="flex items-center gap-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-700">
                  <div className="text-2xl font-bold text-gray-400 w-8">{index + 1}</div>
                  <img
                    src={video.thumbnails.medium}
                    alt={video.title}
                    className="w-40 h-24 object-cover rounded"
                  />
                  <div className="flex-grow">
                    <h3 className="font-semibold mb-1 line-clamp-2">{video.title}</h3>
                    <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span>👁 {formatNumber(video.statistics.viewCount)}</span>
                      <span>👍 {formatNumber(video.statistics.likeCount)}</span>
                      <span>💬 {formatNumber(video.statistics.commentCount)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Videos Tab */}
      {activeTab === 'videos' && (
        <div className="space-y-8">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">최근 비디오</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {recentVideos.map(video => (
                <div key={video.id} className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                  <img
                    src={video.thumbnails.medium}
                    alt={video.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-semibold mb-2 line-clamp-2">{video.title}</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {format(parseISO(video.publishedAt), 'yyyy-MM-dd')}
                    </p>
                    <div className="flex gap-4 text-sm">
                      <span>👁 {formatNumber(video.statistics.viewCount)}</span>
                      <span>👍 {formatNumber(video.statistics.likeCount)}</span>
                      <span>💬 {formatNumber(video.statistics.commentCount)}</span>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedVideo(video);
                        setActiveTab('comments');
                        loadComments(video.id);
                      }}
                      className="mt-3 text-blue-600 hover:text-blue-700 text-sm font-semibold"
                    >
                      댓글 보기 →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === 'comments' && (
        <div className="space-y-6">
          {!selectedVideo ? (
            <div className="card text-center py-12">
              <p className="text-gray-600 dark:text-gray-400">
                비디오를 선택하여 댓글을 확인하세요
              </p>
              <button
                onClick={() => setActiveTab('videos')}
                className="btn-primary mt-4"
              >
                비디오 목록으로 이동
              </button>
            </div>
          ) : (
            <>
              <div className="card">
                <div className="flex gap-4">
                  <img
                    src={selectedVideo.thumbnails.medium}
                    alt={selectedVideo.title}
                    className="w-48 h-32 object-cover rounded"
                  />
                  <div>
                    <h2 className="text-xl font-bold mb-2">{selectedVideo.title}</h2>
                    <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <span>👁 {formatNumber(selectedVideo.statistics.viewCount)}</span>
                      <span>👍 {formatNumber(selectedVideo.statistics.likeCount)}</span>
                      <span>💬 {formatNumber(selectedVideo.statistics.commentCount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {loadingComments ? (
                <div className="card text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                  <p className="text-gray-600 dark:text-gray-400">댓글을 불러오는 중...</p>
                </div>
              ) : comments.length > 0 ? (
                <div className="card">
                  <h3 className="text-xl font-bold mb-4">댓글 ({comments.length}개)</h3>
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {comments.map(comment => (
                      <div key={comment.id} className="flex gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-700">
                        <img
                          src={comment.authorProfileImageUrl}
                          alt={comment.authorDisplayName}
                          className="w-10 h-10 rounded-full"
                        />
                        <div className="flex-grow">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-sm">{comment.authorDisplayName}</span>
                            <span className="text-xs text-gray-500">
                              {format(parseISO(comment.publishedAt), 'yyyy-MM-dd HH:mm')}
                            </span>
                          </div>
                          <p className="text-sm mb-2" dangerouslySetInnerHTML={{ __html: comment.textDisplay }} />
                          <div className="flex gap-3 text-xs text-gray-600 dark:text-gray-400">
                            <span>👍 {comment.likeCount}</span>
                            {comment.replyCount > 0 && <span>💬 {comment.replyCount} replies</span>}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="card text-center py-12">
                  <p className="text-gray-600 dark:text-gray-400">
                    댓글이 비활성화되어 있거나 댓글이 없습니다
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Tags Tab */}
      {activeTab === 'tags' && (
        <div className="space-y-8">
          <div className="card">
            <h2 className="text-xl font-bold mb-4">인기 태그 분석</h2>
            {topTags.length > 0 ? (
              <>
                <div className="mb-6">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topTags.slice(0, 10)}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="tag" angle={-45} textAnchor="end" height={100} />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="count" fill="#8884d8" name="사용 횟수" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 dark:border-gray-700">
                        <th className="text-left py-2 px-4">태그</th>
                        <th className="text-right py-2 px-4">사용 횟수</th>
                        <th className="text-right py-2 px-4">평균 조회수</th>
                        <th className="text-right py-2 px-4">평균 좋아요</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topTags.map((tag, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-800">
                          <td className="py-2 px-4">{tag.tag}</td>
                          <td className="text-right py-2 px-4">{tag.count}</td>
                          <td className="text-right py-2 px-4">{formatNumber(tag.avgViews)}</td>
                          <td className="text-right py-2 px-4">{formatNumber(tag.avgLikes)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="text-center text-gray-600 dark:text-gray-400 py-8">
                분석할 태그 데이터가 없습니다
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
