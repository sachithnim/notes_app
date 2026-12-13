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
