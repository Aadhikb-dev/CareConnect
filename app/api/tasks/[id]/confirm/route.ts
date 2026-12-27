import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { requireAuth } from '@/lib/auth';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = requireAuth(req);
  if ('errorResponse' in auth) return auth.errorResponse;

  try {
    const { confirmationCode } = await req.json();

    if (!confirmationCode || !confirmationCode.trim()) {
      return NextResponse.json(
        { success: false, error: 'Confirmation code is required (e.g. CARE-4821).' },
        { status: 400 }
      );
    }

    const request = await db.assistanceRequests.findById(params.id);
    if (!request) {
      return NextResponse.json({ success: false, error: 'Assistance request not found' }, { status: 404 });
    }

    const requesterId = typeof request.requesterId === 'object'
      ? request.requesterId?._id?.toString()
      : request.requesterId?.toString();

    const assignedVolId = typeof request.assignedVolunteerId === 'object'
      ? request.assignedVolunteerId?._id?.toString()
      : request.assignedVolunteerId?.toString();

    // Authorization: Requester who created request, assigned volunteer (entering requester safety PIN), or coordinator
    const isOwner = requesterId === auth.user.id;
    const isAssignedVolunteer = assignedVolId === auth.user.id;
    const isCoordinator = auth.user.role === 'coordinator';

    if (!isOwner && !isAssignedVolunteer && !isCoordinator) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized: Only the requester, assigned volunteer, or coordinator can verify task completion.' },
        { status: 403 }
      );
    }

    if (request.status === 'COMPLETED') {
      return NextResponse.json({ success: false, error: 'Task is already marked as COMPLETED.' }, { status: 400 });
    }

    // Verify 4-digit numeric PIN
    const cleanExpected = (request.confirmationCode || '').replace(/\D/g, '');
    const cleanProvided = String(confirmationCode).replace(/\D/g, '');

    const isMatch = (cleanExpected.length > 0 && cleanExpected === cleanProvided) ||
      (request.confirmationCode?.trim().toUpperCase() === String(confirmationCode).trim().toUpperCase());

    if (!isMatch) {
      return NextResponse.json(
        {
          success: false,
          error: 'Incorrect 4-digit safety PIN. Please check the numeric PIN provided by the requester.',
        },
        { status: 400 }
      );
    }

    // Code matches! Update Request to COMPLETED
    const updatedRequest = await db.assistanceRequests.updateById(params.id, {
      status: 'COMPLETED',
    });

    // Update Assignment
    const assignment = await db.assignments.findOne({ requestId: params.id });
    if (assignment) {
      await db.assignments.updateById(assignment._id, {
        status: 'COMPLETED',
        completedAt: new Date().toISOString(),
      });
    }

    // Increment volunteer completedTasks count
    if (assignedVolId) {
      const volProfile = await db.volunteerProfiles.findByUserId(assignedVolId);
      if (volProfile) {
        await db.volunteerProfiles.updateById(volProfile._id.toString(), {
          completedTasks: (volProfile.completedTasks || 0) + 1,
        });
      }

      // Notify volunteer
      await db.notifications.create({
        userId: assignedVolId,
        title: 'Task Successfully Completed!',
        message: `Assistance task for "${request.category}" was verified and completed. Thank you for your service!`,
        type: 'task_update',
        relatedRequestId: params.id,
      });
    }

    // Notify requester
    if (requesterId) {
      await db.notifications.create({
        userId: requesterId,
        title: 'Assistance Completed',
        message: `Task "${request.category}" has been successfully completed.`,
        type: 'task_update',
        relatedRequestId: params.id,
      });
    }

    return NextResponse.json({
      success: true,
      message: 'Task completion confirmed successfully!',
      request: updatedRequest,
    });
  } catch (error: any) {
    console.error('Confirm task error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
