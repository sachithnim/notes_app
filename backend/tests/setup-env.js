// Runs before every test file, before any app code is required.
process.env.NODE_ENV = 'test';
process.env.ACCESS_TOKEN_SECRET = 'test-secret';
// The real database is never used in tests; tests/db.js starts an in-memory MongoDB.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/unused';
// The AI features use predictable stand-ins (src/ai/fake.js): no keys, no
// cost. Tests for "AI is off" change config.ai themselves.
process.env.AI_PROVIDER = 'fake';
