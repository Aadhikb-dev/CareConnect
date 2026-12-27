import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const allUsers = await db.users.find({});
    const allProfiles = await db.volunteerProfiles.find({});

    const profileMap = new Map();
    for (const p of allProfiles) {
      const uid = typeof p.userId === 'object' ? p.userId._id?.toString() : p.userId?.toString();
      if (uid) profileMap.set(uid, p);
    }

    const accounts = allUsers.map((u: any) => {
      const p = profileMap.get(u._id.toString());
      return {
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role,
        kycStatus: p?.kycStatus || (u.role === 'volunteer' ? 'PENDING_KYC' : undefined),
        isDemo: u.email.endsWith('@careconnect.org'),
        createdAt: u.createdAt,
      };
    });

    const demoAccounts = accounts.filter((a: any) => a.isDemo);
    const customAccounts = accounts.filter((a: any) => !a.isDemo);

    return NextResponse.json({
      success: true,
      demoAccounts,
      customAccounts,
      allAccounts: accounts,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
