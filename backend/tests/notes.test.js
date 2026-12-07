const request = require('supertest');
const app = require('../src/app');
const db = require('./db');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

async function createUser(email = 'jane@example.com') {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email, password: 'secret123' });
  return `Bearer ${res.body.accessToken}`;
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function addNote(token, note = {}) {
  return request(app)
    .post('/add-note')
    .set('Authorization', token)
    .send({ title: 'Shopping', content: 'Milk and eggs', tags: ['home'], ...note });
}

describe('notes API', () => {
  let token;

  beforeEach(async () => {
    token = await createUser();
  });

  it('requires authentication on every notes endpoint', async () => {
    const id = '64b7f0c2a1b2c3d4e5f6a7b8';
    const calls = [
      request(app).post('/add-note'),
      request(app).put(`/edit-note/${id}`),
      request(app).get('/get-all-notes'),
      request(app).delete(`/delete-note/${id}`),
      request(app).put(`/update-note-pinned/${id}`),
      request(app).get('/search-notes?query=x'),
    ];
    for (const res of await Promise.all(calls)) {
      expect(res.status).toBe(401);
    }
  });

  describe('POST /add-note', () => {
    it('creates a note for the logged-in user', async () => {
      const res = await addNote(token, { tags: [' home ', 'home', '', 'todo'] });

      expect(res.status).toBe(201);
      expect(res.body.note).toEqual(
        expect.objectContaining({ title: 'Shopping', isPinned: false, tags: ['home', 'todo'] })
      );
    });

    it.each([
      [{ title: '' }, 'Title is required'],
      [{ content: '   ' }, 'Content is required'],
      [{ tags: 'home' }, 'Tags must be an array of strings'],
    ])('rejects invalid input %o', async (override, message) => {
      const res = await addNote(token, override);

      expect(res.status).toBe(400);
      expect(res.body.message).toBe(message);
    });

    it('rejects a title that is too long', async () => {
      const res = await addNote(token, { title: 'x'.repeat(201) });
      expect(res.status).toBe(400);
    });
  });

  describe('GET /get-all-notes', () => {
    it('returns only my notes, pinned first then newest first', async () => {
      const first = (await addNote(token, { title: 'First' })).body.note;
      await addNote(token, { title: 'Second' });
      await request(app)
        .put(`/update-note-pinned/${first._id}`)
        .set('Authorization', token)
        .send({ isPinned: true });

      const otherToken = await createUser('other@example.com');
      await addNote(otherToken, { title: 'Not mine' });

      const res = await request(app).get('/get-all-notes').set('Authorization', token);

      expect(res.status).toBe(200);
      expect(res.body.notes.map((n) => n.title)).toEqual(['First', 'Second']);
    });
  });

  describe('PUT /edit-note/:noteId', () => {
    it('updates the provided fields', async () => {
      const { note } = (await addNote(token)).body;

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Authorization', token)
        .send({ title: 'Groceries', tags: ['shopping'] });

      expect(res.status).toBe(200);
      expect(res.body.note).toEqual(
        expect.objectContaining({ title: 'Groceries', content: 'Milk and eggs', tags: ['shopping'] })
      );
    });

    it('returns 400 when nothing changes', async () => {
      const { note } = (await addNote(token)).body;
      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Authorization', token)
        .send({});
      expect(res.status).toBe(400);
    });

    it("returns 404 for another user's note", async () => {
      const { note } = (await addNote(token)).body;
      const otherToken = await createUser('other@example.com');

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Authorization', otherToken)
        .send({ title: 'Hacked' });

      expect(res.status).toBe(404);
    });

    it('returns 404 for a malformed id', async () => {
      const res = await request(app)
        .put('/edit-note/not-an-id')
        .set('Authorization', token)
        .send({ title: 'x' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /delete-note/:noteId', () => {
    it('deletes my note', async () => {
      const { note } = (await addNote(token)).body;

      const res = await request(app).delete(`/delete-note/${note._id}`).set('Authorization', token);
      const after = await request(app).get('/get-all-notes').set('Authorization', token);

      expect(res.status).toBe(200);
      expect(after.body.notes).toHaveLength(0);
    });

    it("cannot delete another user's note", async () => {
      const { note } = (await addNote(token)).body;
      const otherToken = await createUser('other@example.com');

      const res = await request(app)
        .delete(`/delete-note/${note._id}`)
        .set('Authorization', otherToken);

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /update-note-pinned/:noteId', () => {
    it('requires a boolean', async () => {
      const { note } = (await addNote(token)).body;
      const res = await request(app)
        .put(`/update-note-pinned/${note._id}`)
        .set('Authorization', token)
        .send({ isPinned: 'yes' });
      expect(res.status).toBe(400);
    });

    it('pins a note without counting it as an edit (updatedOn unchanged)', async () => {
      const { note } = (await addNote(token)).body;
      await wait(20);

      const res = await request(app)
        .put(`/update-note-pinned/${note._id}`)
        .set('Authorization', token)
        .send({ isPinned: true });

      expect(res.status).toBe(200);
      expect(res.body.note.isPinned).toBe(true);
      expect(res.body.note.updatedOn).toBe(note.updatedOn);
    });
  });

  describe('updatedOn', () => {
    it('starts equal to createdOn and moves forward on a real edit', async () => {
      const { note } = (await addNote(token)).body;
      expect(note.updatedOn).toBe(note.createdOn);
      await wait(20);

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Authorization', token)
        .send({ content: 'Milk, eggs and bread' });

      expect(new Date(res.body.note.updatedOn) > new Date(note.updatedOn)).toBe(true);
      expect(res.body.note.createdOn).toBe(note.createdOn);
    });
  });

  describe('GET /search-notes', () => {
    beforeEach(async () => {
      await addNote(token, { title: 'Meeting notes', content: 'Discuss Q3 (budget)', tags: ['work'] });
      await addNote(token, { title: 'Recipe', content: 'Pancakes', tags: ['cooking'] });
    });

    it.each([
      ['meeting', 'Meeting notes'],
      ['PANCAKES', 'Recipe'],
      ['cook', 'Recipe'],
      ['(budget)', 'Meeting notes'],
    ])('finds %s in title, content or tags', async (query, expectedTitle) => {
      const res = await request(app)
        .get('/search-notes')
        .query({ query })
        .set('Authorization', token);

      expect(res.status).toBe(200);
      expect(res.body.notes.map((n) => n.title)).toEqual([expectedTitle]);
    });

    it('requires a query', async () => {
      const res = await request(app).get('/search-notes').set('Authorization', token);
      expect(res.status).toBe(400);
    });

    it('treats regex characters literally', async () => {
      const res = await request(app)
        .get('/search-notes')
        .query({ query: '.*' })
        .set('Authorization', token);
      expect(res.body.notes).toHaveLength(0);
    });
  });
});
