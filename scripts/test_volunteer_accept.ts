async function testVolunteerAccept() {
  const BASE = 'http://localhost:3000';
  const timestamp = Date.now();

  console.log('Testing fresh volunteer account registration and task acceptance...');

  // 1. Register fresh volunteer
  const regRes = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Vol Accept',
      email: `vol_accept_${timestamp}@gmail.com`,
      phone: '9988776655',
      password: 'Password123!',
      role: 'volunteer',
      address: 'Koramangala, Bengaluru',
      latitude: 12.9352,
      longitude: 77.6186,
    }),
  });
  const regData = await regRes.json();
  console.log('1. Volunteer Registered:', regData.success, regData.user?.id);
  const volToken = regData.token;
  const volUserId = regData.user.id;

  // 2. Coordinator approves volunteer KYC
  const coordLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@careconnect.org', password: 'Password123!' }),
  });
  const coordData = await coordLogin.json();
  const coordToken = coordData.token;

  const approveRes = await fetch(`${BASE}/api/kyc/${volUserId}/approve`, {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${coordToken}` },
  });
  const approveData = await approveRes.json();
  console.log('2. KYC Approved by Coordinator:', approveData.success);

  // 3. Create a request as Kamala Devi (requester)
  const reqLogin = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'kamala@careconnect.org', password: 'Password123!' }),
  });
  const reqData = await reqLogin.json();
  const reqToken = reqData.token;

  const createRes = await fetch(`${BASE}/api/requests`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${reqToken}`,
    },
    body: JSON.stringify({
      category: 'Medicine Pickup',
      description: 'Prescription medicines test',
      preferredDate: '2026-10-16',
      preferredTime: '11:00 AM',
      address: 'Koramangala 5th Block, Bengaluru',
      latitude: 12.9352,
      longitude: 77.6186,
    }),
  });
  const createData = await createRes.json();
  console.log('3. Request Created:', createData.success, createData.request?._id);
  const targetReqId = createData.request._id;

  // 4. Test Volunteer accepting the request WITH a stale requester cookie in headers!
  const acceptRes = await fetch(`${BASE}/api/matching/accept`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${volToken}`, // Volunteer token
      'Cookie': `careconnect_token=${reqToken}`, // Stale requester cookie!
    },
    body: JSON.stringify({ requestId: targetReqId }),
  });
  const acceptData = await acceptRes.json();
  console.log('4. Accept with stale requester cookie -> Status:', acceptRes.status, 'Success:', acceptData.success);
  if (!acceptData.success) {
    console.error('Accept error:', acceptData.error);
  } else {
    console.log('✅ Volunteer accepted successfully! Request status:', acceptData.request?.status);
  }

  process.exit(acceptData.success ? 0 : 1);
}

testVolunteerAccept().catch((e) => {
  console.error(e);
  process.exit(1);
});
