import assert from 'assert';
import mongoose from 'mongoose';
import app from '../server.js';
import User from '../models/User.js';

const PORT = 5055;
let server;
const BASE_URL = `http://localhost:${PORT}/api/auth`;

async function runAuthTests() {
  console.log('🧪 Starting Backend Authentication Tests...\n');

  try {
    // Start test server instance
    server = app.listen(PORT);
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Clean test user if exists
    const testEmail = `testuser_${Date.now()}@example.com`;

    // Test 1: Health check
    console.log('Test 1: Root endpoint health check...');
    const healthRes = await fetch(`http://localhost:${PORT}/`);
    const healthData = await healthRes.json();
    assert.strictEqual(healthRes.status, 200);
    assert.strictEqual(healthData.status, 'online');
    console.log('✅ Passed: Root endpoint is healthy.\n');

    // Test 2: Signup validation (missing fields)
    console.log('Test 2: Signup with missing fields (should return 400)...');
    const invalidSignupRes = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: testEmail }),
    });
    const invalidSignupData = await invalidSignupRes.json();
    assert.strictEqual(invalidSignupRes.status, 400);
    assert.strictEqual(invalidSignupData.success, false);
    console.log('✅ Passed: Missing fields rejected properly.\n');

    // Test 3: Successful Signup
    console.log('Test 3: Successful User Signup...');
    const signupRes = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Candidate',
        email: testEmail,
        password: 'password123',
      }),
    });
    const signupData = await signupRes.json();
    assert.strictEqual(signupRes.status, 201);
    assert.strictEqual(signupData.success, true);
    assert.ok(signupData.data.token, 'Token should be returned');
    assert.strictEqual(signupData.data.email, testEmail);
    console.log('✅ Passed: User created and JWT token generated.\n');

    const jwtToken = signupData.data.token;

    // Test 4: Duplicate Email Signup (should return 400)
    console.log('Test 4: Duplicate signup attempt (should return 400)...');
    const duplicateRes = await fetch(`${BASE_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Candidate Duplicate',
        email: testEmail,
        password: 'password123',
      }),
    });
    const duplicateData = await duplicateRes.json();
    assert.strictEqual(duplicateRes.status, 400);
    assert.strictEqual(duplicateData.success, false);
    console.log('✅ Passed: Duplicate email rejected.\n');

    // Test 5: Successful Login
    console.log('Test 5: Successful Login with correct credentials...');
    const loginRes = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'password123',
      }),
    });
    const loginData = await loginRes.json();
    assert.strictEqual(loginRes.status, 200);
    assert.strictEqual(loginData.success, true);
    assert.ok(loginData.data.token, 'Login should return JWT');
    console.log('✅ Passed: User successfully authenticated.\n');

    // Test 6: Login with Incorrect Password (should return 401)
    console.log('Test 6: Login with wrong password (should return 401)...');
    const wrongPassRes = await fetch(`${BASE_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: testEmail,
        password: 'wrongpassword',
      }),
    });
    const wrongPassData = await wrongPassRes.json();
    assert.strictEqual(wrongPassRes.status, 401);
    assert.strictEqual(wrongPassData.success, false);
    console.log('✅ Passed: Wrong password properly denied.\n');

    // Test 7: Get Logged-in User Profile (/api/auth/me) with token
    console.log('Test 7: Access /api/auth/me with Bearer token...');
    const meRes = await fetch(`${BASE_URL}/me`, {
      headers: {
        Authorization: `Bearer ${jwtToken}`,
      },
    });
    const meData = await meRes.json();
    assert.strictEqual(meRes.status, 200);
    assert.strictEqual(meData.success, true);
    assert.strictEqual(meData.data.email, testEmail);
    console.log('✅ Passed: Profile successfully fetched via JWT.\n');

    // Test 8: Access /api/auth/me without token (should return 401)
    console.log('Test 8: Access /api/auth/me without token (should return 401)...');
    const unauthRes = await fetch(`${BASE_URL}/me`);
    const unauthData = await unauthRes.json();
    assert.strictEqual(unauthRes.status, 401);
    assert.strictEqual(unauthData.success, false);
    console.log('✅ Passed: Protected route strictly guarded.\n');

    // Clean up test user
    await User.deleteOne({ email: testEmail });
    console.log('🧹 Test data cleaned up.');
    console.log('🎉 ALL AUTHENTICATION TESTS PASSED!\n');
  } catch (err) {
    console.error('❌ Test failed with error:', err);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
    process.exit(process.exitCode || 0);
  }
}

runAuthTests();
