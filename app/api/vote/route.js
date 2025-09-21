import { NextResponse } from 'next/server';
import { headers, cookies } from 'next/headers';
import { ObjectId } from 'mongodb';
import dbConnect from '../../../lib/mongodb';
import { Submission, Vote } from '../../../models';

// Generate a unique voter ID combining IP and browser fingerprint
function generateVoterId(clientIP, userAgent) {
  // Create a hash from IP + user agent for better uniqueness
  const crypto = require('crypto');
  const fingerprint = `${clientIP}-${userAgent}`;
  return crypto.createHash('sha256').update(fingerprint).digest('hex').substring(0, 32);
}

export async function POST(request) {
  try {
    await dbConnect();
    
    const { submissionId } = await request.json();
    
    if (!submissionId) {
      return NextResponse.json(
        { error: 'Submission ID is required' },
        { status: 400 }
      );
    }

    // Validate ObjectId format
    if (!ObjectId.isValid(submissionId)) {
      console.error('Invalid ObjectId format:', submissionId);
      return NextResponse.json(
        { error: 'Invalid submission ID format' },
        { status: 400 }
      );
    }

    // Get the client IP address and user agent
    const headersList = await headers();
    const cookieStore = await cookies();
    const forwardedFor = headersList.get('x-forwarded-for');
    const realIP = headersList.get('x-real-ip');
    const userAgent = headersList.get('user-agent') || 'unknown';
    const clientIP = forwardedFor?.split(',')[0] || realIP || 'localhost';
    
    // Generate a unique voter ID combining IP and browser fingerprint
    const voterId = generateVoterId(clientIP, userAgent);
    
    // Check for existing voter cookie
    let voterCookie = cookieStore.get('echolens_voter_id');
    const cookieVoterId = voterCookie?.value;
    
    // Use cookie ID if available, otherwise use generated ID
    const finalVoterId = cookieVoterId || voterId;

    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('POST - Voter identification:', {
        clientIP,
        voterId: voterId.substring(0, 8) + '...',
        cookieVoterId: cookieVoterId ? cookieVoterId.substring(0, 8) + '...' : null,
        finalVoterId: finalVoterId.substring(0, 8) + '...'
      });
    }

    // Check if submission exists and get its type
    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return NextResponse.json(
        { error: 'Submission not found' },
        { status: 404 }
      );
    }

    const submissionType = submission.type; // 'story' or 'photography'
    
    // Find or create vote record for this voter ID
    let voteRecord = await Vote.findOne({ voterIp: finalVoterId });
    
    if (!voteRecord) {
      // Create new vote record
      voteRecord = new Vote({ voterIp: finalVoterId });
    }

    // Check if user has already voted in this category and handle vote switching
    const categoryField = submissionType === 'story' ? 'storyVote' : 'photographyVote';
    
    // If there was a previous vote in this category, decrement that submission's count
    if (voteRecord[categoryField].submissionId) {
      // If voting for the same submission, return current status
      if (voteRecord[categoryField].submissionId.toString() === submissionId) {
        return NextResponse.json({ 
          success: true, 
          message: `You have already voted for this ${submissionType}`,
          alreadyVoted: true,
          votedSubmissionId: submissionId
        });
      }
      
      // Remove previous vote
      await Submission.findByIdAndUpdate(
        voteRecord[categoryField].submissionId,
        { $inc: { voteCount: -1 } }
      );
    }

    // Update the vote record
    voteRecord[categoryField] = {
      submissionId: submissionId,
      votedAt: new Date()
    };
    voteRecord.updatedAt = new Date();
    
    await voteRecord.save();

    // Increment vote count on the new submission
    await Submission.findByIdAndUpdate(
      submissionId,
      { $inc: { voteCount: 1 } }
    );

    // Create response and set voter cookie if it doesn't exist
    const response = NextResponse.json({ 
      success: true, 
      message: `Vote recorded successfully for ${submissionType} competition!`
    });
    
    // Set cookie if it doesn't exist (expires in 1 year)
    if (!cookieVoterId) {
      response.cookies.set('echolens_voter_id', voterId, {
        maxAge: 365 * 24 * 60 * 60, // 1 year
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
    }

    return response;

  } catch (error) {
    console.error('Error recording vote:', error);
    
    // Handle MongoDB CastError specifically
    if (error.name === 'CastError') {
      return NextResponse.json(
        { error: 'Invalid submission ID format' },
        { status: 400 }
      );
    }
    
    return NextResponse.json(
      { error: 'Failed to record vote' },
      { status: 500 }
    );
  }
}

// GET endpoint to check voting status
export async function GET(request) {
  try {
    await dbConnect();
    
    // Get the client IP address and user agent
    const headersList = await headers();
    const cookieStore = await cookies();
    const forwardedFor = headersList.get('x-forwarded-for');
    const realIP = headersList.get('x-real-ip');
    const userAgent = headersList.get('user-agent') || 'unknown';
    const clientIP = forwardedFor?.split(',')[0] || realIP || 'localhost';
    
    // Generate a unique voter ID combining IP and browser fingerprint
    const voterId = generateVoterId(clientIP, userAgent);
    
    // Check for existing voter cookie
    let voterCookie = cookieStore.get('echolens_voter_id');
    const cookieVoterId = voterCookie?.value;
    
    // Use cookie ID if available, otherwise use generated ID
    const finalVoterId = cookieVoterId || voterId;

    // Debug logging for development
    if (process.env.NODE_ENV === 'development') {
      console.log('GET - Voter identification:', {
        clientIP,
        voterId: voterId.substring(0, 8) + '...',
        cookieVoterId: cookieVoterId ? cookieVoterId.substring(0, 8) + '...' : null,
        finalVoterId: finalVoterId.substring(0, 8) + '...'
      });
    }

    // Find vote record for this voter ID
    const voteRecord = await Vote.findOne({ voterIp: finalVoterId });
    
    const votingStatus = {
      hasVotedStory: !!(voteRecord?.storyVote?.submissionId),
      hasVotedPhotography: !!(voteRecord?.photographyVote?.submissionId),
      storyVoteId: voteRecord?.storyVote?.submissionId || null,
      photographyVoteId: voteRecord?.photographyVote?.submissionId || null
    };

    return NextResponse.json(votingStatus);

  } catch (error) {
    console.error('Error checking voting status:', error);
    return NextResponse.json(
      { error: 'Failed to check voting status' },
      { status: 500 }
    );
  }
}