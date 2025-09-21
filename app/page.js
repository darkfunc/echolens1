'use client';

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";

export default function Home() {
  const [votingStatus, setVotingStatus] = useState(null);

  useEffect(() => {
    checkVotingStatus();
  }, []);

  const checkVotingStatus = async () => {
    try {
      const response = await fetch('/api/vote');
      if (response.ok) {
        const data = await response.json();
        setVotingStatus(data);
      }
    } catch (err) {
      console.error('Error checking voting status:', err);
    }
  };
  return (
    <div className="min-h-screen bg-white">
      {/* Navigation Bar */}
      <nav className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Image
              src="/icon.png"
              alt="echolens Logo"
              width={32}
              height={32}
              className="rounded"
            />
            <span className="text-xl font-semibold text-gray-900">ECHOLENS</span>
          </div>
          <Link 
            href="/leaderboard"
            className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-yellow-400 via-yellow-500 to-yellow-600 text-white font-medium rounded-lg hover:from-yellow-500 hover:via-yellow-600 hover:to-yellow-700 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 2L13 8l6 .75-4.12 4.62L16 19l-6-3-6 3 1.12-5.63L1 8.75 7 8l3-6z" clipRule="evenodd" />
            </svg>
            Leaderboard
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:py-20">
        <div className="text-center mb-16">
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-8 relative cursor-default font-playfair">
            <span className="bg-gradient-to-r from-emerald-400 via-teal-500 to-green-600 bg-clip-text text-transparent animate-gradient-flow hover:animate-none hover:from-green-500 hover:via-emerald-600 hover:to-teal-700 transition-all duration-300">
              Voice Through Lens
            </span>
          </h1>
          
          {/* Logo display */}
          <div className="flex justify-center mb-10">
            <Image
              src="/logo.png"
              alt="echolens Logo"
              width={120}
              height={120}
              className="rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300"
            />
          </div>
          
          {/* Inspirational Quote */}
          <div className="mb-10 px-4">
            <p className="text-xl sm:text-2xl lg:text-3xl font-playfair font-medium text-gray-900 leading-relaxed italic relative">
              <span className="text-3xl sm:text-4xl lg:text-5xl align-top">"</span>Where every story and image gets an equal chance to shine<span className="text-3xl sm:text-4xl lg:text-5xl align-bottom">"</span>
            </p>
          </div>
        </div>

        {/* Voting Status */}
        {votingStatus && (votingStatus.hasVotedStory || votingStatus.hasVotedPhotography) && (
          <div className="bg-gray-50 rounded-xl p-6 mb-12 max-w-2xl mx-auto">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">Your voting progress</h3>
            <div className="flex justify-center space-x-8">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${votingStatus.hasVotedStory ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm text-gray-600">Story vote</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${votingStatus.hasVotedPhotography ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                <span className="text-sm text-gray-600">Photo vote</span>
              </div>
            </div>
          </div>
        )}

        {/* Competition Cards */}
        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <CompetitionCard
            title="ESOL Memories Competition"
            description="Share and vote for the most memorable experiences from our ESOL classes - heartwarming moments, achievements, and unforgettable learning journeys"
            icon="📖"
            href="/vote/story"
            hasVoted={votingStatus?.hasVotedStory}
          />
          <CompetitionCard
            title="Nature Photography Competition"
            description="Discover and vote for stunning nature photographs that capture the beauty of our natural world - landscapes, wildlife, and environmental moments"
            icon="🌿"
            href="/vote/photography"
            hasVoted={votingStatus?.hasVotedPhotography}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; {new Date().getFullYear()} All rights reserved by echolens</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function CompetitionCard({ title, description, icon, href, hasVoted }) {
  return (
    <Link href={href}>
      <div className="group relative bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-xl hover:border-gray-300 transition-all duration-300 cursor-pointer">
        {hasVoted && (
          <div className="absolute top-4 right-4 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
        
        <div className="text-center">
          <div className="text-5xl mb-6 group-hover:scale-110 transition-transform duration-300">
            {icon}
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">{title}</h2>
          <p className="text-gray-600 leading-relaxed mb-6">{description}</p>
          
          <div className="inline-flex items-center text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors">
            {hasVoted ? 'View results' : 'Start voting'}
            <svg className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}
