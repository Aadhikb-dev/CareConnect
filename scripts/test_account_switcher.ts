export {};

const BASE_URL = 'http://localhost:3000';

async function testAccountSwitcher() {
  console.log('Testing Dynamic Account Switcher & Persona API...');

  // 1. Fetch /api/auth/accounts
  const accRes = await fetch(`${BASE_URL}/api/auth/accounts`);
  const accData = await accRes.json() as any;
  if (!accData.success) {
    throw new Error('Failed to fetch accounts list: ' + accData.error);
  }
  console.log(`✅ /api/auth/accounts returned ${accData.customAccounts.length} custom accounts and ${accData.demoAccounts.length} demo accounts.`);

  // 2. Switch to Rahul Verma (volunteer)
  const switchVolRes = await fetch(`${BASE_URL}/api/auth/switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'rahul@careconnect.org' }),
  });
  const switchVolData = await switchVolRes.json() as any;
  if (!switchVolData.success || switchVolData.user.role !== 'volunteer') {
    throw new Error('Failed to switch to volunteer: ' + JSON.stringify(switchVolData));
  }
  console.log(`✅ Switched to volunteer: ${switchVolData.user.name} (${switchVolData.user.role}, KYC: ${switchVolData.user.kycStatus})`);

  // Verify Bearer token works on /api/auth/me
  const meVolRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${switchVolData.token}` },
  });
  const meVolData = await meVolRes.json() as any;
  if (!meVolData.success || meVolData.user.role !== 'volunteer') {
    throw new Error('/api/auth/me failed for volunteer');
  }
  console.log('✅ /api/auth/me authenticated volunteer via Bearer token');

  // 3. Switch to Robert Pinto (requester)
  const switchReqRes = await fetch(`${BASE_URL}/api/auth/switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'robert@careconnect.org' }),
  });
  const switchReqData = await switchReqRes.json() as any;
  if (!switchReqData.success || switchReqData.user.role !== 'requester') {
    throw new Error('Failed to switch to requester: ' + JSON.stringify(switchReqData));
  }
  console.log(`✅ Switched to requester: ${switchReqData.user.name} (${switchReqData.user.role})`);

  // 4. Switch to Sarah Jenkins (coordinator)
  const switchCoordRes = await fetch(`${BASE_URL}/api/auth/switch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@careconnect.org' }),
  });
  const switchCoordData = await switchCoordRes.json() as any;
  if (!switchCoordData.success || switchCoordData.user.role !== 'coordinator') {
    throw new Error('Failed to switch to coordinator: ' + JSON.stringify(switchCoordData));
  }
  console.log(`✅ Switched to coordinator: ${switchCoordData.user.name} (${switchCoordData.user.role})`);

  console.log('🎉 All Account Switcher tests passed successfully!');
}

testAccountSwitcher().catch((e) => {
  console.error('❌ Test failed:', e);
  process.exit(1);
});
