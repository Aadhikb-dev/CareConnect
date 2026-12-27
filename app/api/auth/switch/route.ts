import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { signToken, setAuthCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, userId } = body;

    let user = null;
    if (userId) {
      user = await db.users.findById(userId);
    } else if (email) {
      user = await db.users.findOne({ email: email.toLowerCase().trim() });
    }

    if (!user) {
      return NextResponse.json({ success: false, error: 'User account not found.' }, { status: 404 });
    }

    let kycStatus = undefined;
    let volunteerProfile = null;
    if (user.role === 'volunteer') {
      volunteerProfile = await db.volunteerProfiles.findByUserId(user._id.toString());
      kycStatus = volunteerProfile?.kycStatus || 'PENDING_KYC';
    }

    const sessionUser = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
      location: user.location,
      kycStatus,
      volunteerProfile,
    };

    const token = signToken(sessionUser);
    const response = NextResponse.json({
      success: true,
      message: `Switched account to ${user.name} (${user.role}).`,
      user: sessionUser,
      token,
    });

    setAuthCookie(response, token);
    return response;
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
