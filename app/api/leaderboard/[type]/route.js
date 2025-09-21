import { NextResponse } from 'next/server';
import dbConnect from '../../../../lib/mongodb';
import { Submission } from '../../../../models';

export async function GET(request, { params }) {
  try {
    await dbConnect();
    
    const { type } = await params;
    
    if (type !== 'story' && type !== 'photography') {
      return NextResponse.json(
        { error: 'Invalid competition type' },
        { status: 400 }
      );
    }

    // Get top 3 submissions by vote count
    const topSubmissions = await Submission.find({ type })
      .sort({ voteCount: -1, createdAt: -1 }) // Sort by votes desc, then by creation date desc
      .limit(3)
      .select('title ownerName content imageUrl caption voteCount createdAt');

    return NextResponse.json(topSubmissions);
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}