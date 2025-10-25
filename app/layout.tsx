import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "YouTube Analytics - 채널 분석 플랫폼",
  description: "유튜브 채널의 통계, 성장 추이, 인기 비디오, 댓글 분석 등 다양한 분석 기능을 제공합니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>
        <div className="min-h-screen flex flex-col">
          {/* Header */}
          <header className="bg-red-600 text-white shadow-lg">
            <nav className="container mx-auto px-4 py-4">
              <div className="flex items-center justify-between">
                <Link href="/" className="text-2xl font-bold flex items-center gap-2">
                  <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                  </svg>
                  YouTube Analytics
                </Link>
                <div className="flex gap-6">
                  <Link href="/" className="hover:text-gray-200 transition-colors">
                    홈
                  </Link>
                  <Link href="/compare" className="hover:text-gray-200 transition-colors">
                    채널 비교
                  </Link>
                </div>
              </div>
            </nav>
          </header>

          {/* Main Content */}
          <main className="flex-grow container mx-auto px-4 py-8">
            {children}
          </main>

          {/* Footer */}
          <footer className="bg-gray-800 text-white py-6 mt-12">
            <div className="container mx-auto px-4 text-center">
              <p className="text-sm">
                YouTube Analytics Platform - 유튜브 채널 분석 도구
              </p>
              <p className="text-xs text-gray-400 mt-2">
                YouTube Data API v3를 사용합니다
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
