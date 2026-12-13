const request = require('supertest');
const app = require('../src/app');
const Note = require('../src/models/note.model');
const db = require('./db');
const { signUp } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

let cookie;
beforeEach(async () => {
  ({ cookie } = await signUp());
});

const addNote = async (title, extra = {}) => {
  const res = await request(app)
    .post('/add-note')
    .set('Cookie', cookie)
    .send({ title, content: `About ${title}`, ...extra });
  return res.body.note;
};

// Puts a note in Trash straight in the database.
const putInTrash = (note) => Note.updateOne({ _id: note._id }, { deletedAt: new Date() });

const titles = (res) => res.body.notes.map((note) => note.title);

describe('notes in Trash', () => {
  it('are left out of the notes and the archive', async () => {
    await addNote('Kept');
    await putInTrash(await addNote('Gone'));
    const archived = await addNote('Archived gone');
    await Note.updateOne({ _id: archived._id }, { isArchived: true });
    await putInTrash(archived);

    const list = await request(app).get('/get-all-notes').set('Cookie', cookie);
    const archive = await request(app).get('/get-all-notes?archived=true').set('Cookie', cookie);

    expect(titles(list)).toEqual(['Kept']);
    expect(list.body.total).toBe(1);
    expect(titles(archive)).toEqual([]);
  });

  it('are left out of search', async () => {
    await addNote('Paint the fence');
    await putInTrash(await addNote('Paint the door'));

    const res = await request(app).get('/search-notes?query=paint').set('Cookie', cookie);

    expect(titles(res)).toEqual(['Paint the fence']);
  });
});

describe('a note in Trash', () => {
  it("can't be edited, pinned, archived or ticked (404, as if it were gone)", async () => {
    const note = await addNote('Groceries', {
      type: 'checklist',
      items: [{ text: 'Milk' }],
    });
    await putInTrash(note);
    const item = note.items[0]._id;

    const calls = [
      request(app).put(`/edit-note/${note._id}`).send({ title: 'New' }),
      request(app).put(`/update-note-pinned/${note._id}`).send({ isPinned: true }),
      request(app).put(`/update-note-archived/${note._id}`).send({ isArchived: true }),
      request(app).put(`/update-note-item/${note._id}/${item}`).send({ done: true }),
    ];
    for (const call of calls) {
      const res = await call.set('Cookie', cookie);
      expect(res.status).toBe(404);
      expect(res.body.message).toBe('Note not found');
    }

    const saved = await Note.findById(note._id).lean();
    expect(saved).toMatchObject({
      title: 'Groceries',
      isPinned: false,
      isArchived: false,
    });
    expect(saved.items[0].done).toBe(false);
  });
});

describe('DELETE /delete-note/:noteId', () => {
  it('keeps the note, with the time it went to Trash and nothing else changed', async () => {
    const note = await addNote('Pinned', { tags: ['home'] });
    await Note.updateOne({ _id: note._id }, { isPinned: true });
    const before = await Note.findById(note._id).lean();

    const res = await request(app).delete(`/delete-note/${note._id}`).set('Cookie', cookie);

    const after = await Note.findById(note._id).lean();
    expect(res.status).toBe(200);
    expect(after.deletedAt).toBeInstanceOf(Date);
    expect(Date.now() - after.deletedAt.getTime()).toBeLessThan(5000);
    // Not an edit: updatedOn, the pin and the rest stay as they were.
    expect({ ...after, deletedAt: null }).toEqual(before);
  });

  it('answers 404 for a note that is already in Trash', async () => {
    const note = await addNote('Twice');
    await request(app).delete(`/delete-note/${note._id}`).set('Cookie', cookie);

    const res = await request(app).delete(`/delete-note/${note._id}`).set('Cookie', cookie);

    expect(res.status).toBe(404);
  });
});

describe('GET /get-all-notes?trashed=true', () => {
  const trash = () => request(app).get('/get-all-notes?trashed=true').set('Cookie', cookie);

  it('lists the notes in Trash, archived or not, the latest deleted first', async () => {
    await addNote('Still here');
    const first = await addNote('Deleted first');
    const archived = await addNote('Archived, deleted second');
    await Note.updateOne({ _id: archived._id }, { isArchived: true });
    await Note.updateOne({ _id: first._id }, { deletedAt: new Date('2026-12-01') });
    await Note.updateOne({ _id: archived._id }, { deletedAt: new Date('2026-12-02') });

    const res = await trash();

    expect(res.status).toBe(200);
    expect(titles(res)).toEqual(['Archived, deleted second', 'Deleted first']);
    expect(res.body.total).toBe(2);
  });

  it("is searchable, and doesn't show other users' Trash", async () => {
    await putInTrash(await addNote('Old paint list'));
    await putInTrash(await addNote('Old shoes'));
    const jane = cookie;
    ({ cookie } = await signUp('other@example.com'));
    await putInTrash(await addNote('Paint for someone else'));
    cookie = jane;

    const res = await request(app)
      .get('/search-notes?query=paint&trashed=true')
      .set('Cookie', cookie);

    expect(titles(res)).toEqual(['Old paint list']);
  });

  it('answers 400 for a trashed value other than true or false', async () => {
    const res = await request(app).get('/get-all-notes?trashed=yes').set('Cookie', cookie);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('trashed must be true or false');
  });
});

describe('PUT /restore-note/:noteId', () => {
  const restore = (id) => request(app).put(`/restore-note/${id}`).set('Cookie', cookie);

  it('brings the note back exactly as it was', async () => {
    const note = await addNote('Archived and pinned');
    await Note.updateOne({ _id: note._id }, { isArchived: true, isPinned: true });
    const before = await Note.findById(note._id).lean();
    await request(app).delete(`/delete-note/${note._id}`).set('Cookie', cookie);

    const res = await restore(note._id);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Note restored from Trash');
    expect(res.body.note.deletedAt).toBeNull();
    expect(await Note.findById(note._id).lean()).toEqual(before);
  });

  it('answers 404 for a note that is not in Trash', async () => {
    const note = await addNote('Not deleted');

    expect((await restore(note._id)).status).toBe(404);
  });

  it("can't restore someone else's note", async () => {
    const note = await addNote('Mine');
    await putInTrash(note);
    ({ cookie } = await signUp('other@example.com'));

    expect((await restore(note._id)).status).toBe(404);
    expect((await Note.findById(note._id)).deletedAt).not.toBeNull();
  });
});

describe('DELETE /delete-note-forever/:noteId', () => {
  const deleteForever = (id) =>
    request(app).delete(`/delete-note-forever/${id}`).set('Cookie', cookie);

  it('removes a note in Trash for good', async () => {
    const note = await addNote('Gone for good');
    await putInTrash(note);

    const res = await deleteForever(note._id);

    expect(res.status).toBe(200);
    expect(res.body.message).toBe('Note deleted forever');
    expect(await Note.findById(note._id)).toBeNull();
  });

  it('keeps a note that is not in Trash (404)', async () => {
    const note = await addNote('Not deleted');

    expect((await deleteForever(note._id)).status).toBe(404);
    expect(await Note.findById(note._id)).not.toBeNull();
  });

  it("can't delete someone else's note", async () => {
    const note = await addNote('Mine');
    await putInTrash(note);
    ({ cookie } = await signUp('other@example.com'));

    expect((await deleteForever(note._id)).status).toBe(404);
    expect(await Note.findById(note._id)).not.toBeNull();
  });
});

describe('DELETE /empty-trash', () => {
  it("removes every note in the user's Trash and nothing else", async () => {
    await putInTrash(await addNote('Old one'));
    await putInTrash(await addNote('Old two'));
    await addNote('Kept');
    const jane = cookie;
    ({ cookie } = await signUp('other@example.com'));
    await putInTrash(await addNote('Not Jane\'s'));
    cookie = jane;

    const res = await request(app).delete('/empty-trash').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ error: false, deletedCount: 2, message: 'Trash emptied' });
    expect((await Note.find().lean()).map((note) => note.title).sort()).toEqual([
      'Kept',
      "Not Jane's",
    ]);
  });

  it('is fine with an empty Trash', async () => {
    const res = await request(app).delete('/empty-trash').set('Cookie', cookie);

    expect(res.body.deletedCount).toBe(0);
  });
});

describe('removal after 30 days', () => {
  it('is set up in MongoDB as a TTL index on deletedAt', async () => {
    await Note.init(); // waits until Mongoose has built the indexes

    const indexes = await Note.listIndexes();

    expect(indexes).toContainEqual(
      expect.objectContaining({ key: { deletedAt: 1 }, expireAfterSeconds: 30 * 24 * 60 * 60 })
    );
  });
});
