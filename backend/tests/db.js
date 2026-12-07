const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

// Note: `npm test` runs Jest with `node --experimental-vm-modules`. The MongoDB
// driver (v7+) loads Node's `os` module with a dynamic import(), which Jest's
// sandbox only allows with that flag. Without it the driver sends an empty
// handshake and every connection here times out.
async function connect() {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}

async function clear() {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
}

async function close() {
  await mongoose.disconnect();
  if (mongod) await mongod.stop();
}

module.exports = { connect, clear, close };
