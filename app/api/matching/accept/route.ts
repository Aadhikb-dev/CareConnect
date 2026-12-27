import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { requestId } = await req.json();
    if (!requestId) {
      return NextResponse.json({ success: false, error: 'requestId is required' }, { status: 400 });
    }

    const volunteerId = auth.user.id;

    // Check volunteer KYC status
    let profile = await db.volunteerProfiles.findByUserId(volunteerId);
    if (!profile) {
      const dbUser = await db.users.findById(volunteerId);
      if (dbUser) {
        profile = await db.volunteerProfiles.findByUserId(dbUser._id.toString());
      }
    }

    if (!profile) {
      return NextResponse.json({
        success: false,
        error: `Only verified volunteers can accept assistance requests. You are currently signed in as a ${auth.user.role} (${auth.user.name || auth.user.email}). Please switch or sign in to your approved volunteer account.`,
      }, { status: 403 });
    }

    if (profile.kycStatus !== 'APPROVED') {
      return NextResponse.json({
        success: false,
        error: `Only APPROVED volunteers can accept assistance requests. Your current KYC status is ${profile.kycStatus}. Please wait for a coordinator to approve your verification.`,
      }, { status: 403 });
    }

    const request = await db.assistanceRequests.findById(requestId);
    if (!request) {
      return NextResponse.json({ success: false, error: 'Assistance request not found' }, { status: 404 });
    }

    const requesterId = typeof request.requesterId === 'object' ? request.requesterId._id?.toString() : request.requesterId?.toString();
    if (requesterId && requesterId === volunteerId) {
      return NextResponse.json({
        success: false,
        error: 'You cannot accept your own assistance request.',
      }, { status: 400 });
    }

    const assignedId = typeof request.assignedVolunteerId === 'object'
      ? request.assignedVolunteerId?._id?.toString()
      : request.assignedVolunteerId?.toString();

    if (assignedId && assignedId !== volunteerId) {
      return NextResponse.json({
        success: false,
        error: 'This request has already been assigned to another volunteer.',
      }, { status: 409 });
    }

    if (request.status === 'COMPLETED' || request.status === 'CANCELLED') {
      return NextResponse.json({
        success: false,
        error: `Cannot accept request with status ${request.status}.`,
      }, { status: 400 });
    }

    // Update request to ACTIVE / ASSIGNED
    const updatedRequest = await db.assistanceRequests.updateById(requestId, {
      status: 'ACTIVE',
      assignedVolunteerId: volunteerId,
    });

    // Check or create Assignment record
    let assignment = await db.assignments.findOne({ requestId });
    if (!assignment) {
      assignment = await db.assignments.create({
        requestId,
        volunteerId,
        requesterId,
        status: 'ACTIVE',
        acceptedAt: new Date().toISOString(),
      });
    } else {
      assignment = await db.assignments.updateById(assignment._id, {
        status: 'ACTIVE',
        volunteerId,
        acceptedAt: new Date().toISOString(),
      });
    }

    // In-app notification to requester
    const volUser = await db.users.findById(volunteerId);
    await db.notifications.create({
      userId: requesterId,
      title: 'Volunteer Assigned!',
      message: `Volunteer ${volUser?.name || 'A volunteer'} has accepted your request for ${request.category}.`,
      type: 'request_accepted',
      relatedRequestId: requestId,
    });

    // In-app notification to volunteer
    await db.notifications.create({
      userId: volunteerId,
      title: 'Task Assigned',
      message: `You accepted the task: ${request.category}. Coordinate with requester when ready.`,
      type: 'task_update',
      relatedRequestId: requestId,
    });

    return NextResponse.json({
      success: true,
      message: 'Assistance request accepted successfully.',
      request: updatedRequest,
      assignment,
    });
  } catch (error: any) {
    console.error('Accept error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
