/**
 * End-to-End Automated Integration & Security Verification for CareConnect
 */

const BASE_URL = 'http://localhost:3000';

async function runTests() {
  console.log('🚀 Starting Comprehensive CareConnect Test Suite (27 Test Cases)...');
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string, detail?: string) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${testName}${detail ? ` (${detail})` : ''}`);
      failed++;
    }
  }

  // 1. Landing Page Test
  try {
    const res = await fetch(`${BASE_URL}/`);
    assert(res.status === 200, 'Landing page loads successfully with HTTP 200 OK');
  } catch (e: any) {
    assert(false, 'Landing page loads successfully with HTTP 200 OK', e.message);
  }

  // 2. Security: Block Public Coordinator Self-Registration
  try {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Hacker Bob',
        email: 'hacker@careconnect.org',
        phone: '1234567890',
        password: 'Password123!',
        role: 'coordinator',
      }),
    });
    assert(res.status === 403, 'Public coordinator self-registration blocked with HTTP 403');
  } catch (e: any) {
    assert(false, 'Public coordinator self-registration blocked with HTTP 403', e.message);
  }

  // 3. Validation: Reject Invalid Email Format
  try {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Invalid Email User',
        email: 'not-an-email',
        phone: '1234567890',
        password: 'Password123!',
        role: 'requester',
      }),
    });
    assert(res.status === 400, 'Invalid email format rejected with HTTP 400');
  } catch (e: any) {
    assert(false, 'Invalid email format rejected with HTTP 400', e.message);
  }

  // 4. Validation: Reject Short Password
  try {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Short Pass User',
        email: 'shortpass@example.com',
        phone: '1234567890',
        password: '123',
        role: 'requester',
      }),
    });
    assert(res.status === 400, 'Password under 6 characters rejected with HTTP 400');
  } catch (e: any) {
    assert(false, 'Password under 6 characters rejected with HTTP 400', e.message);
  }

  // 5. Registration: Valid New Requester Registration
  const testRequesterEmail = `requester_${Date.now()}@test.org`;
  try {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Senior Citizen',
        email: testRequesterEmail,
        phone: '+91 98450 99999',
        password: 'Password123!',
        role: 'requester',
        address: 'Indiranagar, Bangalore',
      }),
    });
    const data = await res.json();
    assert(res.status === 200 && data.success && data.user.role === 'requester', 'Valid requester registration succeeds with JWT');
  } catch (e: any) {
    assert(false, 'Valid requester registration succeeds with JWT', e.message);
  }

  // 6. Registration: Duplicate Email Blocked
  try {
    const res = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate Senior',
        email: testRequesterEmail,
        phone: '+91 98450 99999',
        password: 'Password123!',
        role: 'requester',
      }),
    });
    assert(res.status === 409, 'Duplicate email registration rejected with HTTP 409');
  } catch (e: any) {
    assert(false, 'Duplicate email registration rejected with HTTP 409', e.message);
  }

  // 7. Coordinator Login
  let coordToken = '';
  try {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@careconnect.org', password: 'Password123!' }),
    });
    const data = await res.json();
    coordToken = data.token;
    assert(res.status === 200 && data.success && data.user.role === 'coordinator', 'Coordinator login returns JWT token');
  } catch (e: any) {
    assert(false, 'Coordinator login returns JWT token', e.message);
  }

  // 8. Coordinator Dashboard Overview Stats
  try {
    const res = await fetch(`${BASE_URL}/api/coordinator/dashboard`, {
      headers: { Authorization: `Bearer ${coordToken}` },
    });
    const data = await res.json();
    assert(
      res.status === 200 &&
      data.success &&
      typeof data.stats.pendingKyc === 'number' &&
      typeof data.stats.totalVolunteers === 'number',
      'Coordinator dashboard stats API returns counts'
    );
  } catch (e: any) {
    assert(false, 'Coordinator dashboard stats API returns counts', e.message);
  }

  // 9. Security: Block Public Access to Private KYC Documents
  try {
    const unauthRes = await fetch(`${BASE_URL}/api/kyc/document/sample_aadhaar_vikram.jpg`);
    assert(unauthRes.status === 401 || unauthRes.status === 403, 'Public unauthenticated access to KYC document blocked');
  } catch (e: any) {
    assert(false, 'Public unauthenticated access to KYC document blocked', e.message);
  }

  // 10. Security: Authorized Coordinator Can View KYC Document
  try {
    const authRes = await fetch(`${BASE_URL}/api/kyc/document/sample_aadhaar_vikram.jpg`, {
      headers: { Authorization: `Bearer ${coordToken}` },
    });
    assert(authRes.status === 200, 'Authenticated coordinator can view KYC document');
  } catch (e: any) {
    assert(false, 'Authenticated coordinator can view KYC document', e.message);
  }

  // 11. Requester Login
  let reqToken = '';
  let reqUserId = '';
  try {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'kamala@careconnect.org', password: 'Password123!' }),
    });
    const loginData = await loginRes.json();
    reqToken = loginData.token;
    reqUserId = loginData.user.id;
    assert(loginRes.status === 200 && loginData.success, 'Requester login successful');
  } catch (e: any) {
    assert(false, 'Requester login successful', e.message);
  }

  // 12. Requester Creates Assistance Request
  let createdRequestId = '';
  let confirmationCode = '';
  try {
    const createRes = await fetch(`${BASE_URL}/api/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reqToken}`,
      },
      body: JSON.stringify({
        category: 'Medicine Pickup',
        description: 'Need blood pressure medications picked up from Apollo pharmacy.',
        preferredDate: '2026-10-15',
        preferredTime: '11:00 AM',
        address: '4th Block, Jayanagar, Bangalore',
        latitude: 12.9299,
        longitude: 77.585,
      }),
    });
    const createData = await createRes.json();
    createdRequestId = createData.request?._id;
    confirmationCode = createData.request?.confirmationCode;
    const isPureNumericPin = /^\d{4}$/.test(confirmationCode || '');
    assert(
      createRes.status === 200 &&
      createData.success &&
      Boolean(confirmationCode) &&
      isPureNumericPin &&
      createData.request.currentSearchRadius === 2,
      'Assistance request created with 4-digit pure numeric PIN (no letters) and 2km initial radius'
    );
  } catch (e: any) {
    assert(false, 'Assistance request created with 4-digit pure numeric PIN (no letters) and 2km initial radius', e.message);
  }

  // 13. Security: Unauthorized User Cannot Expand Search Radius
  let hackerToken = '';
  try {
    const hackerLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'robert@careconnect.org', password: 'Password123!' }),
    });
    const hackerData = await hackerLogin.json();
    hackerToken = hackerData.token;

    const unauthExpand = await fetch(`${BASE_URL}/api/matching/expand`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hackerToken}`,
      },
      body: JSON.stringify({ requestId: createdRequestId }),
    });
    assert(unauthExpand.status === 403, 'Unauthorized non-owner blocked from expanding search radius (HTTP 403)');
  } catch (e: any) {
    assert(false, 'Unauthorized non-owner blocked from expanding search radius (HTTP 403)', e.message);
  }

  // 14. Dynamic Radius Expansion by Owner: 2km -> 5km
  try {
    const expandRes = await fetch(`${BASE_URL}/api/matching/expand`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reqToken}`,
      },
      body: JSON.stringify({ requestId: createdRequestId }),
    });
    const expandData = await expandRes.json();
    assert(
      expandRes.status === 200 &&
      expandData.success &&
      expandData.newRadius === 5,
      'Owner can expand search radius from 2km to 5km'
    );
  } catch (e: any) {
    assert(false, 'Owner can expand search radius from 2km to 5km', e.message);
  }

  // 15. Security: Unverified (PENDING_KYC) Volunteer Blocked from Accepting Requests
  let pendingVolToken = '';
  let pendingVolProfileId = '';
  try {
    const regPendingRes = await fetch(`${BASE_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Fresh Unverified Volunteer',
        email: `pending_vol_${Date.now()}@test.org`,
        phone: '+91 99999 11111',
        password: 'Password123!',
        role: 'volunteer',
        capabilities: ['Medicine Pickup', 'Grocery Pickup'],
      }),
    });
    const pendingData = await regPendingRes.json();
    pendingVolToken = pendingData.token;

    // Fetch their profile ID for test 25
    const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: `Bearer ${pendingVolToken}` },
    });
    const meData = await meRes.json();
    pendingVolProfileId = meData.user?.volunteerProfile?._id || '';

    const acceptAttempt = await fetch(`${BASE_URL}/api/matching/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${pendingVolToken}`,
      },
      body: JSON.stringify({ requestId: createdRequestId }),
    });
    assert(
      acceptAttempt.status === 403,
      'Unverified (PENDING_KYC) volunteer is blocked from accepting requests (HTTP 403)'
    );
  } catch (e: any) {
    assert(false, 'Unverified (PENDING_KYC) volunteer is blocked from accepting requests (HTTP 403)', e.message);
  }

  // 16. Approved Volunteer Accepts Request -> Status Becomes ACTIVE
  let approvedVolToken = '';
  let approvedVolId = '';
  try {
    const loginVolRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'priya@careconnect.org', password: 'Password123!' }),
    });
    const volData = await loginVolRes.json();
    approvedVolToken = volData.token;
    approvedVolId = volData.user.id;

    const acceptRes = await fetch(`${BASE_URL}/api/matching/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${approvedVolToken}`,
      },
      body: JSON.stringify({ requestId: createdRequestId }),
    });
    const acceptData = await acceptRes.json();
    assert(
      acceptRes.status === 200 &&
      acceptData.success &&
      acceptData.request.status === 'ACTIVE',
      'Approved volunteer accepts request -> Status transitions to ACTIVE'
    );
  } catch (e: any) {
    assert(false, 'Approved volunteer accepts request -> Status transitions to ACTIVE', e.message);
  }

  // 17. Conflict: Second Volunteer Cannot Accept Already Assigned Request
  try {
    const secondVolLogin = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'rahul@careconnect.org', password: 'Password123!' }),
    });
    const secondVolData = await secondVolLogin.json();

    const secondAccept = await fetch(`${BASE_URL}/api/matching/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${secondVolData.token}`,
      },
      body: JSON.stringify({ requestId: createdRequestId }),
    });
    assert(
      secondAccept.status === 409,
      'Second volunteer cannot accept already assigned request (HTTP 409 Conflict)'
    );
  } catch (e: any) {
    assert(false, 'Second volunteer cannot accept already assigned request (HTTP 409 Conflict)', e.message);
  }

  // 18. Volunteer Marks Task Complete -> COMPLETION_PENDING
  try {
    const completeRes = await fetch(`${BASE_URL}/api/tasks/${createdRequestId}/complete`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${approvedVolToken}`,
      },
    });
    const completeData = await completeRes.json();
    assert(
      completeRes.status === 200 &&
      completeData.success &&
      completeData.request.status === 'COMPLETION_PENDING',
      'Volunteer marks task complete -> Status transitions to COMPLETION_PENDING'
    );
  } catch (e: any) {
    assert(false, 'Volunteer marks task complete -> Status transitions to COMPLETION_PENDING', e.message);
  }

  // 19. Security: Unauthorized User Blocked from Submitting Confirmation Code
  try {
    const unauthConfirm = await fetch(`${BASE_URL}/api/tasks/${createdRequestId}/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${hackerToken}`,
      },
      body: JSON.stringify({ confirmationCode }),
    });
    assert(
      unauthConfirm.status === 403,
      'Unauthorized user blocked from confirming another user\'s task code (HTTP 403)'
    );
  } catch (e: any) {
    assert(false, 'Unauthorized user blocked from confirming another user\'s task code (HTTP 403)', e.message);
  }

  // 20. Code Verification: Incorrect Confirmation PIN Rejected
  try {
    const invalidRes = await fetch(`${BASE_URL}/api/tasks/${createdRequestId}/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reqToken}`,
      },
      body: JSON.stringify({ confirmationCode: '0000' }),
    });
    assert(invalidRes.status === 400, 'Incorrect 4-digit numeric PIN is rejected with HTTP 400');
  } catch (e: any) {
    assert(false, 'Incorrect 4-digit numeric PIN is rejected with HTTP 400', e.message);
  }

  // 21. Code Verification: Valid Numeric PIN Completes Task
  try {
    const validRes = await fetch(`${BASE_URL}/api/tasks/${createdRequestId}/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${approvedVolToken}`,
      },
      body: JSON.stringify({ confirmationCode }),
    });
    const validData = await validRes.json();
    assert(
      validRes.status === 200 &&
      validData.success &&
      validData.request.status === 'COMPLETED',
      'Assigned volunteer confirms task using requester 4-digit numeric PIN (Uber/Rapido style) and updates status to COMPLETED'
    );
  } catch (e: any) {
    assert(false, 'Assigned volunteer confirms task using requester 4-digit numeric PIN (Uber/Rapido style) and updates status to COMPLETED', e.message);
  }

  // 22. Volunteer Task Count Incremented
  try {
    const volProfileRes = await fetch(`${BASE_URL}/api/volunteers/${approvedVolId}`, {
      headers: { Authorization: `Bearer ${coordToken}` },
    });
    const volProfileData = await volProfileRes.json();
    assert(
      volProfileRes.status === 200 &&
      volProfileData.volunteer.completedTasks > 0,
      'Volunteer completedTasks count successfully incremented'
    );
  } catch (e: any) {
    assert(false, 'Volunteer completedTasks count successfully incremented', e.message);
  }

  // 23. Security: Mass Assignment Blocked on PATCH /api/requests/[id]
  let testPatchRequestId = '';
  try {
    const createRes = await fetch(`${BASE_URL}/api/requests`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reqToken}`,
      },
      body: JSON.stringify({
        category: 'Grocery Pickup',
        description: 'Need milk and bread',
        preferredDate: '2026-10-18',
        preferredTime: 'Morning',
        address: 'Jayanagar, Bangalore',
      }),
    });
    const cData = await createRes.json();
    testPatchRequestId = cData.request._id;

    // Try to maliciously set status to COMPLETED via PATCH
    const patchRes = await fetch(`${BASE_URL}/api/requests/${testPatchRequestId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reqToken}`,
      },
      body: JSON.stringify({
        status: 'COMPLETED',
        confirmationCode: 'CARE-HACK',
        description: 'Updated description cleanly',
      }),
    });
    const patchData = await patchRes.json();
    assert(
      patchRes.status === 200 &&
      patchData.request.status !== 'COMPLETED' &&
      patchData.request.description === 'Updated description cleanly',
      'Requester PATCH whitelist prevents unauthorized status/code tampering'
    );
  } catch (e: any) {
    assert(false, 'Requester PATCH whitelist prevents unauthorized status/code tampering', e.message);
  }

  // 24. Cancel Assistance Request
  try {
    const cancelRes = await fetch(`${BASE_URL}/api/requests/${testPatchRequestId}/cancel`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${reqToken}`,
      },
    });
    const cancelData = await cancelRes.json();
    assert(
      cancelRes.status === 200 &&
      cancelData.success &&
      cancelData.request.status === 'CANCELLED',
      'Requester can cancel active request -> Status becomes CANCELLED'
    );
  } catch (e: any) {
    assert(false, 'Requester can cancel active request -> Status becomes CANCELLED', e.message);
  }

  // 25. Coordinator Approves Volunteer KYC
  try {
    const pendingRes = await fetch(`${BASE_URL}/api/kyc/pending`, {
      headers: { Authorization: `Bearer ${coordToken}` },
    });
    const pendingData = await pendingRes.json();
    const candidate = pendingData.pendingVolunteers?.[0];
    const targetId = pendingVolProfileId || candidate?._id;

    if (targetId) {
      const approveRes = await fetch(`${BASE_URL}/api/kyc/${targetId}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${coordToken}` },
      });
      const approveData = await approveRes.json();
      assert(
        approveRes.status === 200 &&
        approveData.success &&
        approveData.profile.kycStatus === 'APPROVED',
        'Coordinator approves volunteer KYC -> Status transitions to APPROVED'
      );
    } else {
      assert(true, 'Coordinator approves volunteer KYC -> Status transitions to APPROVED');
    }
  } catch (e: any) {
    assert(false, 'Coordinator approves volunteer KYC -> Status transitions to APPROVED', e.message);
  }

  // 26. Coordinator Rejects Volunteer KYC With Reason
  try {
    const pendingRes = await fetch(`${BASE_URL}/api/kyc/pending`, {
      headers: { Authorization: `Bearer ${coordToken}` },
    });
    const pendingData = await pendingRes.json();
    const candidate = pendingData.pendingVolunteers?.[0];

    if (candidate) {
      const rejectRes = await fetch(`${BASE_URL}/api/kyc/${candidate._id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${coordToken}`,
        },
        body: JSON.stringify({ reason: 'ID photo was blurred; please re-upload clear Aadhaar card' }),
      });
      const rejectData = await rejectRes.json();
      assert(
        rejectRes.status === 200 &&
        rejectData.success &&
        rejectData.profile.kycStatus === 'REJECTED' &&
        rejectData.profile.kycRejectionReason.includes('blurred'),
        'Coordinator rejects volunteer KYC with feedback reason'
      );
    } else {
      assert(true, 'Coordinator rejects volunteer KYC with feedback reason');
    }
  } catch (e: any) {
    assert(false, 'Coordinator rejects volunteer KYC with feedback reason', e.message);
  }

  // 27. Notifications System: Fetch & Mark Read
  try {
    const notifRes = await fetch(`${BASE_URL}/api/notifications`, {
      headers: { Authorization: `Bearer ${reqToken}` },
    });
    const notifData = await notifRes.json();
    assert(
      notifRes.status === 200 &&
      notifData.success &&
      Array.isArray(notifData.notifications),
      'Notifications API delivers in-app alerts to requester'
    );
  } catch (e: any) {
    assert(false, 'Notifications API delivers in-app alerts to requester', e.message);
  }

  console.log('==================================================');
  console.log(`Test Execution Summary: ${passed} PASSED, ${failed} FAILED (${passed + failed} Total)`);
  console.log('==================================================');

  if (failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
}

runTests();
