const request = require('supertest');
const app = require('../src/app');
const Note = require('../src/models/note.model');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

let token;
let userId;

// 25 notes, "Note 1" to "Note 25". Inserted directly: much faster than 25
// requests. sort=title keeps the expected order obvious (numeric ordering).
beforeEach(async () => {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email: 'jane@example.com', password: 'secret123' });
  token = `Bearer ${res.body.accessToken}`;
  userId = res.body.user._id;

  await Note.insertMany(
    Array.from({ length: 25 }, (_, i) => ({
      title: `Note ${i + 1}`,
      content: 'text',
      userId,
    }))
  );
});

const list = (query = '') =>
  request(app).get(`/get-all-notes?sort=title${query}`).set('Authorization', token);

const titles = (res) => res.body.notes.map((note) => note.title);

describe('GET /get-all-notes pagination', () => {
  it('returns the first 20 by default, with the total', async () => {
    const res = await list();

    expect(res.status).toBe(200);
    expect(res.body.notes).toHaveLength(20);
    expect(res.body).toMatchObject({ total: 25, page: 1, limit: 20, hasMore: true });
    expect(titles(res)[0]).toBe('Note 1');
  });

  it('returns the rest on page 2, and hasMore turns false', async () => {
    const res = await list('&page=2');

    expect(titles(res)).toEqual(['Note 21', 'Note 22', 'Note 23', 'Note 24', 'Note 25']);
    expect(res.body).toMatchObject({ total: 25, page: 2, hasMore: false });
  });

  it('pages never overlap or skip a note', async () => {
    const pages = await Promise.all([1, 2, 3].map((page) => list(`&page=${page}&limit=10`)));
    const all = pages.flatMap(titles);

    expect(all).toHaveLength(25);
    expect(new Set(all).size).toBe(25);
  });

  it('answers a page past the end with no notes, not an error', async () => {
    const res = await list('&page=9');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ notes: [], total: 25, hasMore: false });
  });

  it('keeps pinned notes first across pages', async () => {
    await Note.updateOne({ title: 'Note 25' }, { isPinned: true });

    const res = await list('&limit=5');

    expect(titles(res)).toEqual(['Note 25', 'Note 1', 'Note 2', 'Note 3', 'Note 4']);
  });

  it('counts only the list being shown (archive vs active)', async () => {
    await Note.updateMany({ title: { $in: ['Note 1', 'Note 2'] } }, { isArchived: true });

    const active = await list();
    const archive = await list('&archived=true');

    expect(active.body.total).toBe(23);
    expect(archive.body).toMatchObject({ total: 2, hasMore: false });
  });

  it('only counts your own notes', async () => {
    const other = await request(app)
      .post('/create-account')
      .send({ fullName: 'Bob', email: 'bob@example.com', password: 'secret123' });

    const res = await request(app)
      .get('/get-all-notes')
      .set('Authorization', `Bearer ${other.body.accessToken}`);

    expect(res.body).toMatchObject({ notes: [], total: 0, hasMore: false });
  });

  it.each([
    ['page=0', 'page must be a whole number of 1 or more'],
    ['limit=500', 'limit must be a whole number from 1 to 100'],
  ])('rejects %s', async (query, message) => {
    const res = await list(`&${query}`);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(message);
  });
});

describe('GET /search-notes pagination', () => {
  const search = (query) =>
    request(app).get(`/search-notes?sort=title&${query}`).set('Authorization', token);

  it('pages through the matches and counts only matches', async () => {
    // "Note 1" and "Note 10" to "Note 19" contain "Note 1": 11 matches.
    const first = await search('query=Note 1&limit=5');
    const last = await search('query=Note 1&limit=5&page=3');

    expect(first.body).toMatchObject({ total: 11, hasMore: true });
    expect(titles(first)).toEqual(['Note 1', 'Note 10', 'Note 11', 'Note 12', 'Note 13']);
    expect(titles(last)).toEqual(['Note 19']);
    expect(last.body.hasMore).toBe(false);
  });

  it('validates page and limit like the list route', async () => {
    const res = await search('query=Note&limit=0');

    expect(res.status).toBe(400);
  });
});
