'use client';

import { useState } from 'react';
import { ChannelStats } from '@/lib/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function ComparePage() {
  const [channelInput, setChannelInput] = useState('');
  const [channels, setChannels] = useState<ChannelStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!channelInput.trim()) return;

    setLoading(true);
    setError('');

    try {
      // 먼저 채널 검색
      const searchResponse = await fetch(`/api/youtube/channel?query=${encodeURIComponent(channelInput)}`);
      const searchData = await searchResponse.json();

      if (!searchResponse.ok || searchData.length === 0) {
        throw new Error('채널을 찾을 수 없습니다');
      }

      const channelId = searchData[0].id;

      // 채널 ID가 이미 추가되어 있는지 확인
      if (channels.some(c => c.id === channelId)) {
        throw new Error('이미 추가된 채널입니다');
      }

      // 채널 상세 정보 가져오기
      const channelResponse = await fetch(`/api/youtube/channel?channelId=${channelId}`);
      const channelData = await channelResponse.json();

      if (!channelResponse.ok) {
        throw new Error(channelData.error || 'Failed to load channel');
      }

      setChannels([...channels, channelData]);
      setChannelInput('');
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const removeChannel = (channelId: string) => {
    setChannels(channels.filter(c => c.id !== channelId));
  };

  const formatNumber = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
    if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
    return n.toString();
  };

  const formatNumberFull = (num: string | number) => {
    const n = typeof num === 'string' ? parseInt(num) : num;
    return n.toLocaleString();
  };

  // 비교 차트 데이터
  const comparisonData = [
    {
      metric: '구독자',
      ...channels.reduce((acc, channel, index) => {
        acc[channel.title] = parseInt(channel.statistics.subscriberCount);
        return acc;
      }, {} as any),
    },
    {
      metric: '총 조회수',
      ...channels.reduce((acc, channel, index) => {
        acc[channel.title] = parseInt(channel.statistics.viewCount);
        return acc;
      }, {} as any),
    },
    {
      metric: '비디오 수',
      ...channels.reduce((acc, channel, index) => {
        acc[channel.title] = parseInt(channel.statistics.videoCount);
        return acc;
      }, {} as any),
    },
  ];

  // 정규화된 레이더 차트 데이터 (최대값 기준 0-100)
  const normalizeValue = (values: number[]) => {
    const max = Math.max(...values);
    return values.map(v => max > 0 ? (v / max) * 100 : 0);
  };

  const subscriberValues = channels.map(c => parseInt(c.statistics.subscriberCount));
  const viewValues = channels.map(c => parseInt(c.statistics.viewCount));
  const videoValues = channels.map(c => parseInt(c.statistics.videoCount));

  const normalizedSubscribers = normalizeValue(subscriberValues);
  const normalizedViews = normalizeValue(viewValues);
  const normalizedVideos = normalizeValue(videoValues);

  const radarData = [
    {
      metric: '구독자',
      ...channels.reduce((acc, channel, index) => {
        acc[channel.title] = normalizedSubscribers[index];
        return acc;
      }, {} as any),
    },
    {
      metric: '총 조회수',
      ...channels.reduce((acc, channel, index) => {
        acc[channel.title] = normalizedViews[index];
        return acc;
      }, {} as any),
    },
    {
      metric: '비디오 수',
      ...channels.reduce((acc, channel, index) => {
        acc[channel.title] = normalizedVideos[index];
        return acc;
      }, {} as any),
    },
    {
      metric: '평균 조회수',
      ...channels.reduce((acc, channel, index) => {
        const avgViews = parseInt(channel.statistics.viewCount) / parseInt(channel.statistics.videoCount);
        const allAvgViews = channels.map(c =>
          parseInt(c.statistics.viewCount) / parseInt(c.statistics.videoCount)
        );
        const normalized = normalizeValue(allAvgViews);
        acc[channel.title] = normalized[index];
        return acc;
      }, {} as any),
    },
  ];

  const CHART_COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff8042', '#8dd1e1'];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">채널 비교</h1>
        <p className="text-gray-600 dark:text-gray-400">
          여러 유튜브 채널을 비교하여 통계와 성과를 분석하세요
        </p>
      </div>

      {/* Add Channel Form */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold mb-4">채널 추가</h2>
        <form onSubmit={handleAddChannel} className="mb-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={channelInput}
              onChange={(e) => setChannelInput(e.target.value)}
              placeholder="채널 이름을 입력하세요"
              className="input-field"
              disabled={loading || channels.length >= 5}
            />
            <button
              type="submit"
              disabled={loading || channels.length >= 5}
              className="btn-primary whitespace-nowrap"
            >
              {loading ? '추가 중...' : '추가'}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {channels.length >= 5 && (
          <div className="bg-yellow-100 dark:bg-yellow-900 border border-yellow-400 dark:border-yellow-600 text-yellow-700 dark:text-yellow-200 px-4 py-3 rounded">
            최대 5개 채널까지 비교할 수 있습니다
          </div>
        )}

        {/* Added Channels */}
        {channels.length > 0 && (
          <div className="mt-6">
            <h3 className="font-bold mb-3">비교 중인 채널 ({channels.length})</h3>
            <div className="space-y-2">
              {channels.map((channel, index) => (
                <div
                  key={channel.id}
                  className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 dark:bg-gray-700"
                >
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                  />
                  <img
                    src={channel.thumbnails.medium}
                    alt={channel.title}
                    className="w-12 h-12 rounded-full"
                  />
                  <div className="flex-grow">
                    <h4 className="font-semibold">{channel.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      구독자: {formatNumber(channel.statistics.subscriberCount)}
                    </p>
                  </div>
                  <button
                    onClick={() => removeChannel(channel.id)}
                    className="text-red-600 hover:text-red-700 font-semibold"
                  >
                    제거
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Comparison Results */}
      {channels.length >= 2 && (
        <div className="space-y-8">
          {/* Stats Table */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">채널 통계 비교</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4">채널</th>
                    <th className="text-right py-3 px-4">구독자</th>
                    <th className="text-right py-3 px-4">총 조회수</th>
                    <th className="text-right py-3 px-4">비디오 수</th>
                    <th className="text-right py-3 px-4">평균 조회수</th>
                  </tr>
                </thead>
                <tbody>
                  {channels.map((channel, index) => {
                    const avgViews = Math.round(
                      parseInt(channel.statistics.viewCount) / parseInt(channel.statistics.videoCount)
                    );
                    return (
                      <tr key={channel.id} className="border-b border-gray-100 dark:border-gray-800">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                            />
                            <img
                              src={channel.thumbnails.default}
                              alt={channel.title}
                              className="w-8 h-8 rounded-full"
                            />
                            <span className="font-semibold">{channel.title}</span>
                          </div>
                        </td>
                        <td className="text-right py-3 px-4">{formatNumberFull(channel.statistics.subscriberCount)}</td>
                        <td className="text-right py-3 px-4">{formatNumberFull(channel.statistics.viewCount)}</td>
                        <td className="text-right py-3 px-4">{formatNumberFull(channel.statistics.videoCount)}</td>
                        <td className="text-right py-3 px-4">{formatNumberFull(avgViews)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bar Chart Comparison */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">구독자 비교</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[comparisonData[0]]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="metric" />
                <YAxis />
                <Tooltip formatter={(value: any) => formatNumberFull(value)} />
                <Legend />
                {channels.map((channel, index) => (
                  <Bar
                    key={channel.id}
                    dataKey={channel.title}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4">총 조회수 비교</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[comparisonData[1]]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="metric" />
                <YAxis />
                <Tooltip formatter={(value: any) => formatNumberFull(value)} />
                <Legend />
                {channels.map((channel, index) => (
                  <Bar
                    key={channel.id}
                    dataKey={channel.title}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="text-xl font-bold mb-4">비디오 수 비교</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={[comparisonData[2]]}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="metric" />
                <YAxis />
                <Tooltip formatter={(value: any) => formatNumberFull(value)} />
                <Legend />
                {channels.map((channel, index) => (
                  <Bar
                    key={channel.id}
                    dataKey={channel.title}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                  />
                ))}
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Radar Chart */}
          <div className="card">
            <h2 className="text-xl font-bold mb-4">종합 성능 비교 (정규화)</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
              각 지표는 비교 대상 채널 중 최대값을 100으로 정규화하여 표시됩니다
            </p>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="metric" />
                <PolarRadiusAxis angle={90} domain={[0, 100]} />
                <Tooltip />
                <Legend />
                {channels.map((channel, index) => (
                  <Radar
                    key={channel.id}
                    name={channel.title}
                    dataKey={channel.title}
                    stroke={CHART_COLORS[index % CHART_COLORS.length]}
                    fill={CHART_COLORS[index % CHART_COLORS.length]}
                    fillOpacity={0.6}
                  />
                ))}
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Insights */}
          <div className="card bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700">
            <h2 className="text-xl font-bold mb-4">인사이트</h2>
            <div className="space-y-3">
              {(() => {
                const maxSubs = Math.max(...channels.map(c => parseInt(c.statistics.subscriberCount)));
                const maxSubsChannel = channels.find(c => parseInt(c.statistics.subscriberCount) === maxSubs);

                const avgViews = channels.map(c =>
                  parseInt(c.statistics.viewCount) / parseInt(c.statistics.videoCount)
                );
                const maxAvgViews = Math.max(...avgViews);
                const maxAvgViewsIndex = avgViews.indexOf(maxAvgViews);
                const maxAvgViewsChannel = channels[maxAvgViewsIndex];

                const maxVideos = Math.max(...channels.map(c => parseInt(c.statistics.videoCount)));
                const maxVideosChannel = channels.find(c => parseInt(c.statistics.videoCount) === maxVideos);

                return (
                  <>
                    <p>
                      📊 <strong>{maxSubsChannel?.title}</strong>이(가) 구독자 수({formatNumber(maxSubs)})에서 1위입니다
                    </p>
                    <p>
                      🎬 <strong>{maxAvgViewsChannel?.title}</strong>이(가) 평균 조회수({formatNumber(maxAvgViews)})에서 1위입니다
                    </p>
                    <p>
                      📹 <strong>{maxVideosChannel?.title}</strong>이(가) 가장 많은 비디오({formatNumber(maxVideos)}개)를 보유하고 있습니다
                    </p>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      )}

      {channels.length === 1 && (
        <div className="card text-center py-12">
          <p className="text-gray-600 dark:text-gray-400">
            비교를 시작하려면 최소 2개의 채널을 추가하세요
          </p>
        </div>
      )}

      {channels.length === 0 && (
        <div className="card text-center py-12">
          <svg className="w-20 h-20 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          <h3 className="text-xl font-bold mb-2">채널 비교 시작하기</h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            위의 입력란에 채널 이름을 입력하여 비교를 시작하세요
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            최대 5개 채널까지 동시에 비교할 수 있습니다
          </p>
        </div>
      )}
    </div>
  );
}
