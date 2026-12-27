import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';
import { runMatchingStep } from '@/lib/matching';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { requestId } = await req.json();
    if (!requestId) {
      return NextResponse.json({ success: false, error: 'requestId is required' }, { status: 400 });
    }

    const request = await db.assistanceRequests.findById(requestId);
    if (!request) {
      return NextResponse.json({ success: false, error: 'Assistance request not found' }, { status: 404 });
    }

    const reqUserId = typeof request.requesterId === 'object' ? request.requesterId?._id?.toString() : request.requesterId?.toString();
    if (auth.user.role !== 'coordinator' && reqUserId !== auth.user.id) {
      return NextResponse.json({
        success: false,
        error: 'Unauthorized: Only the requester or a coordinator can initiate matching.',
      }, { status: 403 });
    }

    const result = await runMatchingStep(requestId);
    return NextResponse.json({
      ...result,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
