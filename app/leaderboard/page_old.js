'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Leaderboard() {
  const [topStories, setTopStories] = useState([]);
  const [topPhotos, setTopPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchLeaderboards();
  }, []);

  const fetchLeaderboards = async () => {
    try {
      const [storiesResponse, photosResponse] = await Promise.all([
        fetch('/api/leaderboard/story'),
        fetch('/api/leaderboard/photography')
      ]);

      if (storiesResponse.ok && photosResponse.ok) {
        const storiesData = await storiesResponse.json();
        const photosData = await photosResponse.json();
        setTopStories(storiesData);
        setTopPhotos(photosData);
      } else {
        setError('Failed to fetch leaderboard data');
      }
    } catch (err) {
      setError('Error loading leaderboard');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <div className="text-gray-600 text-lg">Loading leaderboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-gray-600 hover:text-gray-900 transition-colors font-medium">
              ← Back to Home
            </Link>
            <div className="text-sm text-gray-500">
              Live Results
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <header className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
            Competition Results
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Discover the most voted stories and photographs from our creative community
          </p>
        </header>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-8 max-w-2xl mx-auto">
            {error}
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Story Competition Leaderboard */}
          <div className="bg-white">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-4">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Story Competition</h2>
              <p className="text-gray-600">Most voted stories</p>
            </div>
            
            {topStories.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                </div>
                <p className="text-gray-500 text-lg">No stories available yet</p>
              </div>
            ) : (
              <div className="space-y-6">
                {topStories.map((story, index) => (
                  <StoryLeaderboardCard
                    key={story._id}
                    story={story}
                    position={index + 1}
                  />
                ))}
              </div>
            )}

            <div className="text-center mt-10">
              <Link
                href="/vote/story"
                className="inline-flex items-center px-6 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                Vote for Stories
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
                  className="inline-block bg-gradient-to-r from-orange-400 to-red-500 text-white px-6 py-3 rounded-full font-semibold hover:shadow-lg transition-all"
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Photography Competition Leaderboard */}
          <div className="bg-white">
            <div className="text-center mb-10">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 mb-4">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h2 className="text-3xl font-bold text-gray-900 mb-2">Photography Competition</h2>
              <p className="text-gray-600">Most voted photographs</p>
            </div>
            
            {topPhotos.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  </svg>
                </div>
                <p className="text-gray-500 text-lg">No photos available yet</p>
              </div>
            ) : (
              <div className="space-y-6">
                {topPhotos.map((photo, index) => (
                  <PhotoLeaderboardCard
                    key={photo._id}
                    photo={photo}
                    position={index + 1}
                  />
                ))}
              </div>
            )}

            <div className="text-center mt-10">
              <Link
                href="/vote/photography"
                className="inline-flex items-center px-6 py-3 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                Vote for Photos
                <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StoryLeaderboardCard({ story, position }) {
  const getPositionIcon = (pos) => {
    switch (pos) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${pos}`;
    }
  };

  const getPositionColor = (pos) => {
    switch (pos) {
      case 1: return 'from-yellow-400 to-yellow-600';
      case 2: return 'from-gray-300 to-gray-500';
      case 3: return 'from-amber-600 to-amber-800';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  return (
    <div className={`bg-gradient-to-r ${getPositionColor(position)} p-6 rounded-xl shadow-lg`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="text-2xl mr-3">{getPositionIcon(position)}</span>
          <div>
            <h3 className="text-xl font-bold text-white">{story.title}</h3>
            <p className="text-white/90 font-medium">by {story.ownerName}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="bg-white/20 px-4 py-2 rounded-full">
            <span className="text-white font-bold text-lg">{story.voteCount}</span>
            <div className="text-white/80 text-sm">votes</div>
          </div>
        </div>
      </div>
      
      <div className="bg-white/10 p-4 rounded-lg">
        <p className="text-white/90 text-sm line-clamp-3">
          {story.content.slice(0, 200)}...
        </p>
      </div>
    </div>
  );
}

function PhotoLeaderboardCard({ photo, position }) {
  const [imageError, setImageError] = useState(false);
  
  const getPositionIcon = (pos) => {
    switch (pos) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return `#${pos}`;
    }
  };

  const getPositionColor = (pos) => {
    switch (pos) {
      case 1: return 'from-yellow-400 to-yellow-600';
      case 2: return 'from-gray-300 to-gray-500';
      case 3: return 'from-amber-600 to-amber-800';
      default: return 'from-gray-400 to-gray-600';
    }
  };

  return (
    <div className={`bg-gradient-to-r ${getPositionColor(position)} p-6 rounded-xl shadow-lg`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <span className="text-2xl mr-3">{getPositionIcon(position)}</span>
          <div>
            <h3 className="text-xl font-bold text-white">{photo.title}</h3>
            <p className="text-white/90 font-medium">by {photo.ownerName}</p>
          </div>
        </div>
        <div className="text-center">
          <div className="bg-white/20 px-4 py-2 rounded-full">
            <span className="text-white font-bold text-lg">{photo.voteCount}</span>
            <div className="text-white/80 text-sm">votes</div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-3 gap-4">
        <div className="col-span-1">
          <div className="aspect-square bg-white/10 rounded-lg overflow-hidden">
            {!imageError ? (
              <Image
                src={photo.imageUrl}
                alt={photo.title}
                width={150}
                height={150}
                className="w-full h-full object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-white/60">📷</span>
              </div>
            )}
          </div>
        </div>
        <div className="col-span-2">
          <div className="bg-white/10 p-4 rounded-lg h-full">
            <p className="text-white/90 text-sm">
              "{photo.caption}"
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}