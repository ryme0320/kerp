'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface SearchResult {
  id: string;
  title: string;
  thumbnail: string;
  description: string;
}

export default function Home() {
  const [query, setQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(`/api/youtube/channel?query=${encodeURIComponent(query)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to search channels');
      }

      setSearchResults(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while searching');
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  const handleChannelSelect = (channelId: string) => {
    router.push(`/channel/${channelId}`);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Hero Section */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold mb-4 text-gray-900 dark:text-white">
          YouTube 채널 분석 플랫폼
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          유튜브 채널의 성장을 분석하고 인사이트를 얻으세요
        </p>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card">
            <div className="text-4xl mb-3">📊</div>
            <h3 className="font-bold text-lg mb-2">채널 통계</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              구독자, 조회수, 비디오 수 등 상세 통계
            </p>
          </div>
          <div className="card">
            <div className="text-4xl mb-3">📈</div>
            <h3 className="font-bold text-lg mb-2">성장 분석</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              시간에 따른 채널 성장 추이 시각화
            </p>
          </div>
          <div className="card">
            <div className="text-4xl mb-3">🎬</div>
            <h3 className="font-bold text-lg mb-2">비디오 분석</h3>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              인기 비디오, 태그, 키워드 분석
            </p>
          </div>
        </div>
      </div>

      {/* Search Section */}
      <div className="card max-w-3xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-center">채널 검색</h2>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="채널 이름을 입력하세요 (예: MrBeast, 침착맨)"
              className="input-field"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-primary whitespace-nowrap"
            >
              {loading ? '검색 중...' : '검색'}
            </button>
          </div>
        </form>

        {error && (
          <div className="bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-200 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {/* Search Results */}
        {searchResults.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-bold text-lg mb-4">검색 결과</h3>
            {searchResults.map((channel) => (
              <div
                key={channel.id}
                onClick={() => handleChannelSelect(channel.id)}
                className="flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer transition-colors"
              >
                <img
                  src={channel.thumbnail}
                  alt={channel.title}
                  className="w-20 h-20 rounded-full"
                />
                <div className="flex-grow">
                  <h4 className="font-bold text-lg">{channel.title}</h4>
                  <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">
                    {channel.description}
                  </p>
                </div>
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Instructions */}
      <div className="mt-12 card max-w-3xl mx-auto bg-blue-50 dark:bg-blue-900 border-blue-200 dark:border-blue-700">
        <h3 className="font-bold text-lg mb-3">시작하기</h3>
        <ol className="list-decimal list-inside space-y-2 text-gray-700 dark:text-gray-300">
          <li>위의 검색창에 분석하고 싶은 유튜브 채널 이름을 입력하세요</li>
          <li>검색 결과에서 원하는 채널을 선택하세요</li>
          <li>채널의 통계, 비디오 분석, 댓글 분석 등 다양한 정보를 확인하세요</li>
          <li>여러 채널을 비교하려면 상단의 &quot;채널 비교&quot; 메뉴를 이용하세요</li>
        </ol>
      </div>
    </div>
  );
}
