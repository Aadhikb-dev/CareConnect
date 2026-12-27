import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { hashPassword, signToken, setAuthCookie } from '@/lib/auth';
import { UserRole } from '@/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, password, role, address, latitude, longitude, capabilities, availability } = body;

    const cleanName = typeof name === 'string' ? name.trim() : '';
    const cleanEmail = typeof email === 'string' ? email.toLowerCase().trim() : '';
    const cleanPhone = typeof phone === 'string' ? phone.trim() : '';
    const cleanPassword = typeof password === 'string' ? password : '';
    const cleanRole = typeof role === 'string' ? role.trim() : '';

    // Validation
    if (!cleanName || !cleanEmail || !cleanPhone || !cleanPassword || !cleanRole) {
      return NextResponse.json(
        { success: false, error: 'Name, email, phone, password, and role are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (cleanPassword.length < 6) {
      return NextResponse.json(
        { success: false, error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (cleanRole === 'coordinator') {
      return NextResponse.json(
        { success: false, error: 'Coordinator accounts cannot be self-registered. Please contact system administration.' },
        { status: 403 }
      );
    }

    const validRoles: UserRole[] = ['requester', 'volunteer'];
    if (!validRoles.includes(cleanRole as UserRole)) {
      return NextResponse.json(
        { success: false, error: 'Invalid user role selected. Must be requester or volunteer.' },
        { status: 400 }
      );
    }

    // Check duplicate email
    const existing = await db.users.findOne({ email: cleanEmail });
    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email address already exists. Please sign in instead.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(cleanPassword);
    const coords: [number, number] = [
      typeof longitude === 'number' ? longitude : 77.5946,
      typeof latitude === 'number' ? latitude : 12.9716,
    ];

    const newUser = await db.users.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      passwordHash,
      role,
      address: address || 'Bangalore, Karnataka',
      location: {
        type: 'Point',
        coordinates: coords,
      },
    });

    let kycStatus = undefined;

    // If role is volunteer, create their initial VolunteerProfile
    if (role === 'volunteer') {
      kycStatus = 'PENDING_KYC';
      const allDefaultCategories: any[] = [
        'Grocery Pickup',
        'Medicine Pickup',
        'Hospital/Medical Assistance',
        'Transport Assistance',
        'Home Visit',
        'Companionship',
        'Other',
      ];
      const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      const defaultSlots = ['Morning (8 AM - 12 PM)', 'Afternoon (12 PM - 4 PM)', 'Evening (4 PM - 8 PM)'];

      await db.volunteerProfiles.create({
        userId: newUser._id,
        capabilities: Array.isArray(capabilities) && capabilities.length > 0 ? capabilities : allDefaultCategories,
        availability: Array.isArray(availability) && availability.length > 0 ? availability : allDays.map((d) => ({ day: d, slots: defaultSlots })),
        location: {
          type: 'Point',
          coordinates: coords,
        },
        address: address || 'Bangalore, Karnataka',
        kycStatus: 'PENDING_KYC',
        completedTasks: 0,
      });

      // Send welcome notification
      await db.notifications.create({
        userId: newUser._id,
        title: 'Complete Your KYC Verification',
        message: 'Welcome to CareConnect! Please upload an identity document to become an approved volunteer.',
        type: 'kyc_update',
      });
    }

    const sessionUser = {
      id: newUser._id.toString(),
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      phone: newUser.phone,
      address: newUser.address,
      location: newUser.location,
      kycStatus: kycStatus as any,
    };

    const token = signToken(sessionUser);
    const response = NextResponse.json({
      success: true,
      message: 'Account successfully registered.',
      user: sessionUser,
      token,
    });

    setAuthCookie(response, token);
    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error during registration.' },
      { status: 500 }
    );
  }
}
