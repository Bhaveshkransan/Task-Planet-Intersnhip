import assert from 'assert';
import mongoose from 'mongoose';
import app from '../server.js';
import User from '../models/User.js';
import Post from '../models/Post.js';

const PORT = 5056;
let server;
const AUTH_URL = `http://localhost:${PORT}/api/auth`;
const POSTS_URL = `http://localhost:${PORT}/api/posts`;

async function runPostsTests() {
  console.log('🧪 Starting Backend Posts, Likes & Comments Tests...\n');

  try {
    server = app.listen(PORT);
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Setup 2 test users
    const timestamp = Date.now();
    const user1Email = `user1_${timestamp}@example.com`;
    const user2Email = `user2_${timestamp}@example.com`;

    const user1Res = await fetch(`${AUTH_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Alice Johnson',
        email: user1Email,
        password: 'password123',
      }),
    });
    const user1Data = await user1Res.json();
    const token1 = user1Data.data.token;

    const user2Res = await fetch(`${AUTH_URL}/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Bob Smith',
        email: user2Email,
        password: 'password123',
      }),
    });
    const user2Data = await user2Res.json();
    const token2 = user2Data.data.token;

    console.log('✅ Setup: Created 2 test users (Alice & Bob).\n');

    // Test 1: Unauthenticated Post Creation (should return 401)
    console.log('Test 1: Create post without auth token (should return 401)...');
    const unauthPostRes = await fetch(POSTS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: 'Unauthorized post' }),
    });
    assert.strictEqual(unauthPostRes.status, 401);
    console.log('✅ Passed: Unauthenticated post creation blocked.\n');

    // Test 2: Empty post validation (neither text nor image -> should return 400)
    console.log('Test 2: Create empty post with neither text nor image (should return 400)...');
    const emptyPostRes = await fetch(POSTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token1}`,
      },
      body: JSON.stringify({ text: '   ' }),
    });
    assert.strictEqual(emptyPostRes.status, 400);
    console.log('✅ Passed: Empty post properly rejected.\n');

    // Test 3: Create post with text only
    console.log('Test 3: Create post with text only...');
    const textPostRes = await fetch(POSTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token1}`,
      },
      body: JSON.stringify({ text: 'Hello TaskPlanet world! This is my first text-only post.' }),
    });
    const textPostData = await textPostRes.json();
    assert.strictEqual(textPostRes.status, 201);
    assert.strictEqual(textPostData.data.username, 'Alice Johnson');
    assert.strictEqual(textPostData.data.text, 'Hello TaskPlanet world! This is my first text-only post.');
    const postId1 = textPostData.data._id;
    console.log('✅ Passed: Text-only post created.\n');

    // Test 4: Create post with image only
    console.log('Test 4: Create post with image only...');
    const imagePostRes = await fetch(POSTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token2}`,
      },
      body: JSON.stringify({ imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe' }),
    });
    const imagePostData = await imagePostRes.json();
    assert.strictEqual(imagePostRes.status, 201);
    assert.strictEqual(imagePostData.data.username, 'Bob Smith');
    assert.ok(imagePostData.data.image);
    console.log('✅ Passed: Image-only post created.\n');

    // Test 5: Create post with both text AND image
    console.log('Test 5: Create post with both text and image...');
    const combinedPostRes = await fetch(POSTS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token1}`,
      },
      body: JSON.stringify({
        text: 'Beautiful sunset view today!',
        imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e',
      }),
    });
    const combinedPostData = await combinedPostRes.json();
    assert.strictEqual(combinedPostRes.status, 201);
    assert.strictEqual(combinedPostData.data.text, 'Beautiful sunset view today!');
    assert.ok(combinedPostData.data.image);
    const combinedPostId = combinedPostData.data._id;
    console.log('✅ Passed: Combined text & image post created.\n');

    // Test 6: Public Feed with Pagination
    console.log('Test 6: Fetch public feed with pagination...');
    const feedRes = await fetch(`${POSTS_URL}?page=1&limit=10`);
    const feedData = await feedRes.json();
    assert.strictEqual(feedRes.status, 200);
    assert.strictEqual(feedData.success, true);
    assert.ok(feedData.pagination.totalPosts >= 3);
    assert.ok(Array.isArray(feedData.data));
    console.log(`✅ Passed: Feed returned ${feedData.data.length} posts with pagination metadata.\n`);

    // Test 7: Like a post (Bob likes Alice's post)
    console.log('Test 7: Bob likes Alice\'s post (should save username and update count)...');
    const likeRes = await fetch(`${POSTS_URL}/${postId1}/like`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token2}`,
      },
    });
    const likeData = await likeRes.json();
    assert.strictEqual(likeRes.status, 200);
    assert.strictEqual(likeData.data.isLiked, true);
    assert.strictEqual(likeData.data.likesCount, 1);
    assert.strictEqual(likeData.data.likes[0].username, 'Bob Smith');
    console.log('✅ Passed: Like added with username stored.\n');

    // Test 8: Toggle Like / Unlike (Bob unlikes Alice's post)
    console.log('Test 8: Bob clicks like again (toggle / unlike)...');
    const unlikeRes = await fetch(`${POSTS_URL}/${postId1}/like`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token2}`,
      },
    });
    const unlikeData = await unlikeRes.json();
    assert.strictEqual(unlikeRes.status, 200);
    assert.strictEqual(unlikeData.data.isLiked, false);
    assert.strictEqual(unlikeData.data.likesCount, 0);
    console.log('✅ Passed: Post unliked and count updated.\n');

    // Test 9: Add Comment
    console.log('Test 9: Bob comments on Alice\'s post...');
    const commentRes = await fetch(`${POSTS_URL}/${combinedPostId}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token2}`,
      },
      body: JSON.stringify({ text: 'Stunning photo, Alice!' }),
    });
    const commentData = await commentRes.json();
    assert.strictEqual(commentRes.status, 201);
    assert.strictEqual(commentData.data.commentsCount, 1);
    assert.strictEqual(commentData.data.comment.username, 'Bob Smith');
    assert.strictEqual(commentData.data.comment.text, 'Stunning photo, Alice!');
    console.log('✅ Passed: Comment added with username and timestamp.\n');

    // Test 10: Empty Comment Validation
    console.log('Test 10: Attempt to add empty comment (should return 400)...');
    const emptyCommentRes = await fetch(`${POSTS_URL}/${combinedPostId}/comment`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token2}`,
      },
      body: JSON.stringify({ text: '   ' }),
    });
    assert.strictEqual(emptyCommentRes.status, 400);
    console.log('✅ Passed: Empty comment rejected.\n');

    // Test 11: Get single post by ID
    console.log('Test 11: Fetch single post by ID with comments...');
    const singleRes = await fetch(`${POSTS_URL}/${combinedPostId}`);
    const singleData = await singleRes.json();
    assert.strictEqual(singleRes.status, 200);
    assert.strictEqual(singleData.data.comments.length, 1);
    assert.strictEqual(singleData.data.comments[0].text, 'Stunning photo, Alice!');
    console.log('✅ Passed: Single post details retrieved.\n');

    // Test 12: Unauthorized Delete (Bob tries to delete Alice's post -> should return 403)
    console.log('Test 12: Bob tries to delete Alice\'s post (should return 403 Forbidden)...');
    const forbiddenDeleteRes = await fetch(`${POSTS_URL}/${postId1}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token2}`,
      },
    });
    assert.strictEqual(forbiddenDeleteRes.status, 403);
    console.log('✅ Passed: Unauthorized deletion blocked.\n');

    // Test 13: Authorized Delete (Alice deletes her own post)
    console.log('Test 13: Alice deletes her own post (should return 200)...');
    const deleteRes = await fetch(`${POSTS_URL}/${postId1}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token1}`,
      },
    });
    assert.strictEqual(deleteRes.status, 200);
    console.log('✅ Passed: Post deleted by author.\n');

    // Clean up
    await User.deleteMany({ email: { $in: [user1Email, user2Email] } });
    await Post.deleteMany({ username: { $in: ['Alice Johnson', 'Bob Smith'] } });
    console.log('🧹 Test data cleaned up.');
    console.log('🎉 ALL POST, LIKE & COMMENT TESTS PASSED!\n');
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

runPostsTests();
