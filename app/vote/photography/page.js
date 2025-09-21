'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Toast from '../../../components/Toast';

export default function PhotographyVoting() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [voting, setVoting] = useState(null);
  const [error, setError] = useState('');
  const [hasVoted, setHasVoted] = useState(false);
  const [votedPhotoId, setVotedPhotoId] = useState(null);
  const [selectedPhoto, setSelectedPhoto] = useState(null); // For modal
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
  };

  const closeToast = () => {
    setToast({ show: false, message: '', type: 'success' });
  };

  useEffect(() => {
    fetchPhotos();
    checkVotingStatus();
    
    // Set up real-time polling for vote counts
    const pollInterval = setInterval(() => {
      fetchPhotos();
    }, 10000); // Poll every 10 seconds
    
    return () => clearInterval(pollInterval);
  }, []);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setSelectedPhoto(null);
      }
    };

    if (selectedPhoto) {
      document.addEventListener('keydown', handleEscape);
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedPhoto]);

  const shuffleArray = (array) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const checkVotingStatus = async () => {
    try {
      const response = await fetch('/api/vote');
      if (response.ok) {
        const data = await response.json();
        setHasVoted(data.hasVotedPhotography);
        setVotedPhotoId(data.photographyVoteId);
      }
    } catch (err) {
      console.error('Error checking voting status:', err);
    }
  };

  useEffect(() => {
    fetchPhotos();
  }, []);

  const fetchPhotos = async () => {
    try {
      const response = await fetch('/api/submissions/photography');
      if (response.ok) {
        const data = await response.json();
        
        // Shuffle the photos array to ensure fair display order using Fisher-Yates algorithm
        const shuffledPhotos = shuffleArray(data);
        
        setPhotos(shuffledPhotos);
      } else {
        setError('Failed to fetch photos');
      }
    } catch (err) {
      setError('Error loading photos');
    } finally {
      setLoading(false);
    }
  };

  const handleVote = async (submissionId) => {
    setVoting(submissionId);
    try {
      const response = await fetch('/api/vote', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ submissionId }),
      });

      const data = await response.json();
      
      if (response.ok) {
        // Handle vote switching - decrease old vote, increase new vote
        setPhotos(photos.map(photo => {
          if (photo._id === submissionId) {
            return { ...photo, voteCount: photo.voteCount + 1 };
          } else if (photo._id === votedPhotoId && !data.alreadyVoted) {
            // If switching from another photo, decrease its count
            return { ...photo, voteCount: Math.max(0, photo.voteCount - 1) };
          }
          return photo;
        }));
        
        setHasVoted(true);
        setVotedPhotoId(submissionId);
        
        if (data.alreadyVoted) {
          showToast('You have already voted for this photo.', 'info');
        } else if (votedPhotoId && votedPhotoId !== submissionId) {
          showToast('Your vote has been switched successfully! You can also vote in the Story competition.', 'success');
        } else {
          showToast('Your vote has been recorded! You can also vote in the Story competition.', 'success');
        }
      } else {
        if (data.alreadyVoted) {
          setHasVoted(true);
          setVotedPhotoId(data.votedSubmissionId);
        }
        showToast(data.error || 'Failed to vote', 'error');
      }
    } catch (err) {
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
          <div className="text-gray-600">Loading photos...</div>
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
        <div className="max-w-6xl mx-auto px-4 py-12 text-center">
          <div className="flex items-center justify-center mb-4">
            <span className="text-4xl mr-3">🌿</span>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Nature Photography Competition</h1>
          </div>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Vote for your favorite nature photograph that captures the beauty of our natural world.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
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
              <span className="text-green-800 font-medium">You've voted in the Photography competition</span>
            </div>
            <Link href="/vote/story" className="text-blue-600 hover:text-blue-800 font-medium transition-colors">
              Vote in Story competition →
            </Link>
          </div>
        )}

        {hasVoted && (
          <div className="bg-green-500 text-white p-4 rounded-lg mb-8 max-w-2xl mx-auto text-center">
            ✅ You have already voted in the Photography competition! 
            <Link href="/vote/story" className="ml-2 underline font-semibold">
              Vote in Story competition →
            </Link>
          </div>
        )}

        {photos.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-6xl mb-4">📷</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No photos available yet</h2>
            <p className="text-gray-600 mb-8">Photos will be added soon. Check back later!</p>
            <Link href="/leaderboard" className="inline-flex items-center px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors">
              View Leaderboard
              <svg className="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {photos.map((photo) => (
              <PhotoCard
                key={photo._id}
                photo={photo}
                onVote={handleVote}
                onImageClick={setSelectedPhoto}
                isVoting={voting === photo._id}
                hasVoted={hasVoted}
                votedPhotoId={votedPhotoId}
              />
            ))}
          </div>
        )}
      </div>

      {/* Photo Modal */}
      {selectedPhoto && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedPhoto(null)}
        >
          {/* Close button - top right corner */}
          <button
            onClick={() => setSelectedPhoto(null)}
            className="absolute top-6 right-6 bg-black bg-opacity-50 hover:bg-opacity-70 text-white rounded-full p-3 transition-all duration-300 z-20 backdrop-blur-sm"
            title="Close (Esc)"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          {/* Photo container - responsive and full size */}
          <div className="relative max-w-[95vw] max-h-[95vh] w-auto h-auto" onClick={(e) => e.stopPropagation()}>
            <Image
              src={selectedPhoto.imageUrl}
              alt={selectedPhoto.title}
              width={1200}
              height={800}
              className="max-w-full max-h-[95vh] w-auto h-auto object-contain rounded-lg shadow-2xl"
              priority
            />
          </div>
        </div>
      )}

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

function PhotoCard({ photo, onVote, onImageClick, isVoting, hasVoted, votedPhotoId }) {
  const [imageError, setImageError] = useState(false);
  const isVotedPhoto = votedPhotoId === photo._id;

  return (
    <div className={`bg-white rounded-2xl border ${isVotedPhoto ? 'border-green-200 ring-2 ring-green-100' : 'border-gray-200'} overflow-hidden hover:shadow-xl transition-all duration-300 group`}>
      <div className="relative aspect-[4/3] cursor-pointer group/image" onClick={() => onImageClick(photo)}>
        {!imageError ? (
          <>
            <Image
              src={photo.imageUrl}
              alt={photo.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              onError={() => setImageError(true)}
            />
            {/* Hover overlay - only show on hover */}
            <div className="absolute inset-0 bg-black opacity-0 group-hover/image:opacity-20 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
              <div className="bg-white rounded-full p-2 opacity-0 group-hover/image:opacity-100 transform scale-75 group-hover/image:scale-100 transition-all duration-300 shadow-lg pointer-events-none">
                <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </div>
            </div>
          </>
        ) : (
          <div className="w-full h-full bg-gray-100 flex items-center justify-center">
            <div className="text-gray-400 text-center">
              <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <div className="text-sm">Image unavailable</div>
            </div>
          </div>
        )}
        
        <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white px-2 py-1 rounded-full text-sm font-medium">
          {photo.voteCount} votes
        </div>

        {isVotedPhoto && (
          <div className="absolute top-3 left-3 bg-green-500 text-white rounded-full p-1.5">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      <div className="p-6">
        <div className="mb-4">
          <h3 className="text-lg font-bold text-gray-900 mb-1">{photo.title}</h3>
          <div className="flex items-center justify-between">
            <p className="text-gray-600 font-medium">by <span className="font-bold">{photo.ownerName}</span>, {photo.age}</p>
            {isVotedPhoto && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Your vote
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div className="text-xs text-gray-500">
            {new Date(photo.createdAt).toLocaleDateString('en-US', { 
              month: 'short', 
              day: 'numeric',
              year: 'numeric' 
            })}
          </div>
                    <button
            onClick={() => onVote(photo._id)}
            disabled={isVoting}
            className={`inline-flex items-center px-4 py-2 rounded-lg font-medium transition-all duration-300 text-sm ${
              isVotedPhoto
                ? 'bg-green-100 text-green-800 cursor-default'
                : 'bg-gray-900 text-white hover:bg-gray-800 hover:shadow-lg transform hover:-translate-y-0.5'
            } disabled:opacity-50 disabled:transform-none`}
          >
            {isVoting ? (
              <>
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2"></div>
                Voting
              </>
            ) : isVotedPhoto ? (
              <>
                <svg className="w-3 h-3 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
                Voted
              </>
            ) : (
              <>
                <svg className="w-3 h-3 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                Vote
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}