import { db, getStore, reloadStore } from '../lib/db';
import { hashPassword } from '../lib/auth';
import { runMatchingStep } from '../lib/matching';

async function test() {
  console.log('--- Initial Requests Count:', getStore().assistanceRequests.length);

  // 1. Create a user
  const user = await db.users.create({
    name: 'Vanishing Test User',
    email: 'vanish_' + Date.now() + '@test.com',
    phone: '9876543210',
    passwordHash: await hashPassword('password123'),
    role: 'requester',
    address: 'Indiranagar, Bengaluru',
    location: { type: 'Point', coordinates: [77.6412, 12.9784] },
  });
  console.log('Created User ID:', user._id);

  // 2. Create a request
  const newReq = await db.assistanceRequests.create({
    requesterId: user._id,
    category: 'Grocery Pickup',
    description: 'Fresh vegetables from market',
    preferredDate: '2026-10-15',
    preferredTime: '10:00 AM',
    location: { type: 'Point', coordinates: [77.6412, 12.9784] },
    address: 'Indiranagar, Bengaluru',
    status: 'PENDING',
    currentSearchRadius: 2,
    notifiedVolunteers: [],
    declinedVolunteers: [],
    assignedVolunteerId: null,
    confirmationCode: '5432',
  });
  console.log('Created Request ID:', newReq._id);
  console.log('After create, Store Requests Count:', getStore().assistanceRequests.length);

  // 3. Run matching step
  const match = await runMatchingStep(newReq._id);
  console.log('Match result status:', match.status);
  console.log('After match, Store Requests Count:', getStore().assistanceRequests.length);

  // 4. Query requests as requester
  const query = { requesterId: user._id };
  const found = await db.assistanceRequests.find(query);
  console.log('Query { requesterId: user._id } found:', found.length);

  // 5. Query with string ID
  const foundStr = await db.assistanceRequests.find({ requesterId: user._id.toString() });
  console.log('Query { requesterId: string } found:', foundStr.length);

  // 6. Reload store from disk
  const reloaded = reloadStore();
  console.log('After reloadStore, disk requests count:', reloaded.assistanceRequests.length);
  const foundAfterReload = await db.assistanceRequests.find({ requesterId: user._id.toString() });
  console.log('Query after reload found:', foundAfterReload.length);

  process.exit(0);
}

test().catch((err) => {
  console.error(err);
  process.exit(1);
});
