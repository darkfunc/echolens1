'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Toast from '../../../components/Toast';

export default function StoryVoting() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);
  const [votedStoryId, setVotedStoryId] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  const closeToast = () => {
    setToast({ show: false, message: '', type: 'success' });
  };
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStories();
    checkVotingStatus();
  }, []);

  const checkVotingStatus = async () => {
    try {
      const response = await fetch('/api/vote');
      if (response.ok) {
        const data = await response.json();
        setHasVoted(data.hasVotedStory);
        setVotedStoryId(data.storyVoteId);
      }
    } catch (err) {
      console.error('Error checking voting status:', err);
    }
  };

  useEffect(() => {
    fetchStories();
  }, []);

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const fetchStories = async () => {
    try {
      const response = await fetch('/api/submissions/story');
      if (response.ok) {
        const data = await response.json();
        console.log('Stories data:', data); // Debug log
        console.log('First story ID example:', data[0]?._id, 'Type:', typeof data[0]?._id); // Debug log
        // Ensure all stories have valid _id
        const validStories = data.filter(story => story._id);
        
        // Shuffle the stories array to ensure fair display order using Fisher-Yates algorithm
        const shuffledStories = shuffleArray(validStories);
        
        console.log('Valid stories count:', shuffledStories.length); // Debug log
        setStories(shuffledStories);
      } else {
        setError('Failed to fetch stories');
      }
    } catch (err) {
      setError('Error loading stories');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (submissionId) => {
    setVoting(submissionId);
    console.log('Attempting to vote for:', submissionId, 'Current voted ID:', votedStoryId);
    console.log('SubmissionId type:', typeof submissionId, 'Length:', submissionId?.length);
    try {
      const response = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ submissionId }),
      });

      let data;
      const responseText = await response.text();
      
      try {
        data = JSON.parse(responseText);
      } catch (jsonError) {
        console.error('Failed to parse JSON response:', jsonError);
        console.error('Response text:', responseText);
        console.error('Response status:', response.status);
        showToast(`Server error (${response.status})`, 'error');
        return;
      }
      
      console.log('Vote response:', { status: response.status, ok: response.ok, data });
      
      if (response.ok) {
        if (data.alreadyVoted) {
          // Already voted for this story, just show message
          showToast('You have already voted for this story.', 'info');
          setHasVoted(true);
          setVotedStoryId(submissionId);
        } else {
          // Vote was successful, update counts
          setStories(stories.map(story => {
            if (story._id === submissionId) {
              return { ...story, voteCount: story.voteCount + 1 };
            } else if (story._id === votedStoryId) {
              // If switching from another story, decrease its count
              return { ...story, voteCount: Math.max(0, story.voteCount - 1) };
            }
            return story;
          }));
          
          setHasVoted(true);
          setVotedStoryId(submissionId);
          
          if (votedStoryId && votedStoryId !== submissionId) {
            showToast('Your vote has been switched successfully! You can also vote in the Photography competition.', 'success');
          } else {
            showToast('Your vote has been recorded! You can also vote in the Photography competition.', 'success');
          }
        }
      } else {
        if (data.alreadyVoted) {
          setHasVoted(true);
          setVotedStoryId(data.votedSubmissionId);
        }
        console.error('Vote failed:', data);
        showToast(data.error || `Failed to vote (${response.status})`, 'error');
      }
    } catch (err) {
      console.error('Vote error:', err);
      showToast('Error submitting vote', 'error');
    } finally {
      setVoting(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-4"></div>
          <div className="text-gray-600">Loading stories...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white border-b border-gray-100 px-4 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 text-gray-600 hover:text-gray-900 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
            <span className="font-medium">Back to Home</span>
          </Link>
          <div className="flex items-center space-x-3">
            <Image
              src="/icon.png"
              alt="echolens Logo"
              width={24}
              height={24}
              className="rounded"
            />
            <span className="font-semibold text-gray-900">ECHOLENS</span>
          </div>
        </div>
      </nav>

      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <div className="flex items-center justify-center mb-4">
            <span className="text-4xl mr-3">📖</span>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">The Best Moments In ESOL</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Vote for your favorite story. You can cast one vote in this competition.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {hasVoted && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8 text-center">
            <div className="flex items-center justify-center mb-2">
              <svg className="w-5 h-5 text-green-600 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-green-800 font-medium">You've voted in the Story competition</span>
            </div>
            <Link href="/vote/photography" className="text-blue-600 hover:text-blue-800 font-medium transition-colors">
              Vote in Photography competition →
            </Link>
          </div>
        )}

        {stories.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📚</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No stories available yet</h2>
            <p className="text-gray-600 mb-8">Stories will be added soon. Check back later!</p>
            <Link href="/leaderboard" className="inline-flex items-center px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
              View Leaderboard
              <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {stories.map((story, index) => (
              <StoryCard
                key={story._id || `story-${index}`}
                story={story}
                onVote={handleVote}
                isVoting={voting === story._id}
                hasVoted={hasVoted}
                votedStoryId={votedStoryId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; {new Date().getFullYear()} All rights reserved by echolens</p>
          </div>
        </div>
      </footer>
      
      {/* Toast Notification */}
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={closeToast}
      />
    </div>
  );
}

function StoryCard({ story, onVote, isVoting, hasVoted, votedStoryId }) {
  const isVotedStory = votedStoryId === story._id;
  
  return (
    <div className={`bg-white rounded-2xl border ${isVotedStory ? 'border-green-200 ring-2 ring-green-100' : 'border-gray-200'} p-6 sm:p-8 hover:shadow-lg transition-all duration-300`}>
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between mb-6">
        <div className="flex-1">
          <div className="flex items-center space-x-4 mb-4">
            <p className="text-gray-600 font-medium">by <span className="font-bold">{story.ownerName}</span>, {story.age}</p>
            {isVotedStory && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Your vote
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center space-x-2 sm:ml-6">
          <div className="text-center bg-gray-50 rounded-lg px-4 py-2">
            <div className="text-2xl font-bold text-gray-900">{story.voteCount}</div>
            <div className="text-xs text-gray-500 uppercase tracking-wide">Votes</div>
          </div>
        </div>
      </div>

      <div className="prose prose-gray max-w-none mb-6">
        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
          {story.content}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pt-6 border-t border-gray-100">
        <div className="text-sm text-gray-500 mb-4 sm:mb-0">
          Submitted on {new Date(story.createdAt).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })}
        </div>
        <button
          onClick={() => onVote(story._id)}
          disabled={isVoting || isVotedStory}
          className={`inline-flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
            isVotedStory
              ? 'bg-green-600 text-white hover:bg-green-700 hover:shadow-lg transform hover:-translate-y-0.5'
              : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg transform hover:-translate-y-0.5'
          } disabled:opacity-50 disabled:transform-none`}
        >
          {isVoting ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Voting...
            </>
          ) : isVotedStory ? (
            <>
              <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              Voted
            </>
          ) : (
            <>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              Vote for this story
            </>
          )}
        </button>
      </div>
    </div>
  );
}