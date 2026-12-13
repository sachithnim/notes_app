const request = require('supertest');
const app = require('../src/app');
const Note = require('../src/models/note.model');
const db = require('./db');
const { signUp } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

describe("a note's embedding", () => {
  it('is stored, but left out of queries and API answers unless asked for', async () => {
    const { cookie } = await signUp();
    const res = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title: 'Trip', content: 'Budget' });
    const id = res.body.note._id;
    await Note.updateOne({ _id: id }, { embedding: [0.6, 0.8], embeddingKey: 'abc' });

    const list = await request(app).get('/get-all-notes').set('Cookie', cookie);
    const plain = await Note.findById(id).lean();
    const withEmbedding = await Note.findById(id).select('+embedding +embeddingKey').lean();

    expect(list.body.notes[0]).not.toHaveProperty('embedding');
    expect(list.body.notes[0]).not.toHaveProperty('embeddingKey');
    expect(plain).not.toHaveProperty('embedding');
    expect(withEmbedding).toMatchObject({ embedding: [0.6, 0.8], embeddingKey: 'abc' });
  });

  it('starts empty: a new note has none until one is made', async () => {
    const { cookie } = await signUp();
    const res = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title: 'Trip', content: 'Budget' });

    const saved = await Note.findById(res.body.note._id).select('+embedding +embeddingKey').lean();

    expect(saved.embedding).toBeUndefined();
    expect(saved.embeddingKey).toBeUndefined();
  });
});
