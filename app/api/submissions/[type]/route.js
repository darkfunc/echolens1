import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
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

    const submissions = await Submission.find({ type })
      .sort({ createdAt: -1 })
      .select('_id title ownerName content imageUrl caption voteCount createdAt age')
      .lean(); // Use lean() for better performance and to get plain objects

    // Ensure _id is converted to string for React keys and filter out invalid ObjectIds
    const submissionsWithStringIds = submissions
      .filter(submission => {
        // Validate that the ObjectId is properly formatted
        try {
          return ObjectId.isValid(submission._id) && submission._id.toString().length === 24;
        } catch {
          console.warn('Filtering out submission with invalid ObjectId:', submission._id);
          return false;
        }
      })
      .map(submission => ({
        ...submission,
        _id: submission._id.toString()
      }));

    return NextResponse.json(submissionsWithStringIds);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}