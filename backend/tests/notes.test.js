const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Note = require('../src/models/note.model');
const db = require('./db');
const { loginCookie } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

async function createUser(email = 'jane@example.com') {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email, password: 'secret123' });
  return loginCookie(res);
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function addNote(token, note = {}) {
  return request(app)
    .post('/add-note')
    .set('Cookie', token)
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
      request(app).put(`/update-note-archived/${id}`),
      request(app).get('/search-notes?query=x'),
      request(app).put(`/restore-note/${id}`),
      request(app).delete(`/delete-note-forever/${id}`),
      request(app).delete('/empty-trash'),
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
        .set('Cookie', token)
        .send({ isPinned: true });

      const otherToken = await createUser('other@example.com');
      await addNote(otherToken, { title: 'Not mine' });

      const res = await request(app).get('/get-all-notes').set('Cookie', token);

      expect(res.status).toBe(200);
      expect(res.body.notes.map((n) => n.title)).toEqual(['First', 'Second']);
    });

    describe('?sort=', () => {
      // Created in this order: banana, Apple, note 10, note 2. Then "banana" is edited.
      beforeEach(async () => {
        const banana = (await addNote(token, { title: 'banana' })).body.note;
        await wait(10);
        await addNote(token, { title: 'Apple' });
        await wait(10);
        await addNote(token, { title: 'note 10' });
        await wait(10);
        await addNote(token, { title: 'note 2' });
        await wait(10);
        await request(app)
          .put(`/edit-note/${banana._id}`)
          .set('Cookie', token)
          .send({ content: 'edited' });
      });

      const titles = async (sort) => {
        const res = await request(app)
          .get('/get-all-notes')
          .query(sort ? { sort } : {})
          .set('Cookie', token);
        expect(res.status).toBe(200);
        return res.body.notes.map((n) => n.title);
      };

      it('defaults to newest first', async () => {
        expect(await titles()).toEqual(['note 2', 'note 10', 'Apple', 'banana']);
        expect(await titles('newest')).toEqual(await titles());
      });

      it('sorts oldest first', async () => {
        expect(await titles('oldest')).toEqual(['banana', 'Apple', 'note 10', 'note 2']);
      });

      it('sorts by most recently edited', async () => {
        expect(await titles('updated')).toEqual(['banana', 'note 2', 'note 10', 'Apple']);
      });

      it('sorts titles A-Z, ignoring case and comparing numbers as numbers', async () => {
        expect(await titles('title')).toEqual(['Apple', 'banana', 'note 2', 'note 10']);
      });

      it('keeps pinned notes first in every order', async () => {
        const notes = (await request(app).get('/get-all-notes').set('Cookie', token)).body
          .notes;
        const note10 = notes.find((n) => n.title === 'note 10');
        await request(app)
          .put(`/update-note-pinned/${note10._id}`)
          .set('Cookie', token)
          .send({ isPinned: true });

        for (const sort of ['newest', 'oldest', 'updated', 'title']) {
          expect((await titles(sort))[0]).toBe('note 10');
        }
      });

      it('rejects an unknown sort with 400', async () => {
        const res = await request(app)
          .get('/get-all-notes?sort=random')
          .set('Cookie', token);
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('sort must be one of: newest, oldest, updated, title');
      });

      it("rejects inherited object keys like 'constructor'", async () => {
        const res = await request(app)
          .get('/get-all-notes?sort=constructor')
          .set('Cookie', token);
        expect(res.status).toBe(400);
      });

      it('sorts search results too', async () => {
        const res = await request(app)
          .get('/search-notes')
          .query({ query: 'note', sort: 'title' })
          .set('Cookie', token);
        expect(res.body.notes.map((n) => n.title)).toEqual(['note 2', 'note 10']);
      });
    });
  });

  describe('PUT /edit-note/:noteId', () => {
    it('updates the provided fields', async () => {
      const { note } = (await addNote(token)).body;

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Cookie', token)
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
        .set('Cookie', token)
        .send({});
      expect(res.status).toBe(400);
    });

    it("returns 404 for another user's note", async () => {
      const { note } = (await addNote(token)).body;
      const otherToken = await createUser('other@example.com');

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Cookie', otherToken)
        .send({ title: 'Hacked' });

      expect(res.status).toBe(404);
    });

    it('returns 404 for a malformed id', async () => {
      const res = await request(app)
        .put('/edit-note/not-an-id')
        .set('Cookie', token)
        .send({ title: 'x' });
      expect(res.status).toBe(404);
    });
  });

  describe('DELETE /delete-note/:noteId', () => {
    it('moves my note to Trash, out of my notes', async () => {
      const { note } = (await addNote(token)).body;

      const res = await request(app).delete(`/delete-note/${note._id}`).set('Cookie', token);
      const after = await request(app).get('/get-all-notes').set('Cookie', token);

      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Note moved to Trash');
      expect(res.body.note.deletedAt).toEqual(expect.any(String));
      expect(after.body.notes).toHaveLength(0);
    });

    it("cannot delete another user's note", async () => {
      const { note } = (await addNote(token)).body;
      const otherToken = await createUser('other@example.com');

      const res = await request(app)
        .delete(`/delete-note/${note._id}`)
        .set('Cookie', otherToken);

      expect(res.status).toBe(404);
    });
  });

  describe('PUT /update-note-pinned/:noteId', () => {
    it('requires a boolean', async () => {
      const { note } = (await addNote(token)).body;
      const res = await request(app)
        .put(`/update-note-pinned/${note._id}`)
        .set('Cookie', token)
        .send({ isPinned: 'yes' });
      expect(res.status).toBe(400);
    });

    it('pins a note without counting it as an edit (updatedOn unchanged)', async () => {
      const { note } = (await addNote(token)).body;
      await wait(20);

      const res = await request(app)
        .put(`/update-note-pinned/${note._id}`)
        .set('Cookie', token)
        .send({ isPinned: true });

      expect(res.status).toBe(200);
      expect(res.body.note.isPinned).toBe(true);
      expect(res.body.note.updatedOn).toBe(note.updatedOn);
    });
  });

  describe('archiving', () => {
    const archive = (id, isArchived = true, auth = token) =>
      request(app)
        .put(`/update-note-archived/${id}`)
        .set('Cookie', auth)
        .send({ isArchived });
    const list = (query = {}) =>
      request(app).get('/get-all-notes').query(query).set('Cookie', token);

    it('moves a note from the main list to the archive and back', async () => {
      const { note } = (await addNote(token, { title: 'Old idea' })).body;
      await addNote(token, { title: 'Current' });

      const res = await archive(note._id);
      expect(res.status).toBe(200);
      expect(res.body.message).toBe('Note archived');
      expect(res.body.note.isArchived).toBe(true);

      expect((await list()).body.notes.map((n) => n.title)).toEqual(['Current']);
      expect((await list({ archived: true })).body.notes.map((n) => n.title)).toEqual([
        'Old idea',
      ]);

      const restored = await archive(note._id, false);
      expect(restored.body.message).toBe('Note restored');
      expect((await list()).body.notes).toHaveLength(2);
      expect((await list({ archived: true })).body.notes).toHaveLength(0);
    });

    it('unpins a note when archiving it, and does not count as an edit', async () => {
      const { note } = (await addNote(token)).body;
      await request(app)
        .put(`/update-note-pinned/${note._id}`)
        .set('Cookie', token)
        .send({ isPinned: true });
      await wait(20);

      const res = await archive(note._id);
      expect(res.body.note.isPinned).toBe(false);
      expect(res.body.note.updatedOn).toBe(note.updatedOn);
    });

    it('treats notes saved before archiving existed as active', async () => {
      const { note } = (await addNote(token)).body;
      // Simulate an old document that has no isArchived field at all.
      await Note.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(note._id) },
        { $unset: { isArchived: '' } }
      );
      expect((await list()).body.notes).toHaveLength(1);
      expect((await list({ archived: true })).body.notes).toHaveLength(0);
    });

    it('searches the archive separately', async () => {
      const { note } = (await addNote(token, { title: 'Archived milk' })).body;
      await addNote(token, { title: 'Active milk' });
      await archive(note._id);

      const search = (query) =>
        request(app).get('/search-notes').query(query).set('Cookie', token);
      expect((await search({ query: 'milk' })).body.notes.map((n) => n.title)).toEqual([
        'Active milk',
      ]);
      expect(
        (await search({ query: 'milk', archived: true })).body.notes.map((n) => n.title)
      ).toEqual(['Archived milk']);
    });

    it('validates input and ownership', async () => {
      const { note } = (await addNote(token)).body;
      expect((await archive(note._id, 'yes')).status).toBe(400);
      expect((await list({ archived: 'maybe' })).status).toBe(400);

      const otherToken = await createUser('other@example.com');
      expect((await archive(note._id, true, otherToken)).status).toBe(404);
    });
  });

  describe('note colours', () => {
    it("defaults to 'default'", async () => {
      const { note } = (await addNote(token)).body;
      expect(note.color).toBe('default');
    });

    it('saves a colour on create and changes it on edit', async () => {
      const { note } = (await addNote(token, { color: 'yellow' })).body;
      expect(note.color).toBe('yellow');

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Cookie', token)
        .send({ color: 'blue' });
      expect(res.status).toBe(200);
      expect(res.body.note.color).toBe('blue');
    });

    it('rejects an unknown colour with 400 on create and edit', async () => {
      const created = await addNote(token, { color: '#ff0000' });
      expect(created.status).toBe(400);
      expect(created.body.message).toMatch(/^color must be one of: default, red/);

      const { note } = (await addNote(token)).body;
      const edited = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Cookie', token)
        .send({ color: 'rainbow' });
      expect(edited.status).toBe(400);
    });
  });

  describe('updatedOn', () => {
    it('starts equal to createdOn and moves forward on a real edit', async () => {
      const { note } = (await addNote(token)).body;
      expect(note.updatedOn).toBe(note.createdOn);
      await wait(20);

      const res = await request(app)
        .put(`/edit-note/${note._id}`)
        .set('Cookie', token)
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
        .set('Cookie', token);

      expect(res.status).toBe(200);
      expect(res.body.notes.map((n) => n.title)).toEqual([expectedTitle]);
    });

    it('requires a query', async () => {
      const res = await request(app).get('/search-notes').set('Cookie', token);
      expect(res.status).toBe(400);
    });

    it('treats regex characters literally', async () => {
      const res = await request(app)
        .get('/search-notes')
        .query({ query: '.*' })
        .set('Cookie', token);
      expect(res.body.notes).toHaveLength(0);
    });
  });
});
