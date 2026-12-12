const request = require('supertest');
const app = require('../src/app');
const db = require('./db');
const { signUp } = require('./helpers');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

let cookie;
beforeEach(async () => {
  ({ cookie } = await signUp());
});

const addChecklist = (items, extra = {}) =>
  request(app)
    .post('/add-note')
    .set('Cookie', cookie)
    .send({ title: 'Groceries', type: 'checklist', items, ...extra });

describe('adding a checklist', () => {
  it('saves the items, unticked unless they say otherwise', async () => {
    const res = await addChecklist([{ text: 'Milk' }, { text: 'Eggs', done: true }]);

    expect(res.status).toBe(201);
    expect(res.body.note).toMatchObject({ type: 'checklist', content: '' });
    expect(res.body.note.items).toEqual([
      { _id: expect.any(String), text: 'Milk', done: false },
      { _id: expect.any(String), text: 'Eggs', done: true },
    ]);
  });

  it('trims items and drops blank ones', async () => {
    const res = await addChecklist([{ text: '  Milk ' }, { text: '   ' }, { text: '' }]);
    expect(res.body.note.items.map((item) => item.text)).toEqual(['Milk']);
  });

  it('needs no content, and ignores any that is sent', async () => {
    const res = await addChecklist([{ text: 'Milk' }], { content: 'ignored' });
    expect(res.body.note.content).toBe('');
  });

  it('needs at least one item', async () => {
    const res = await addChecklist([{ text: '  ' }]);
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('A checklist needs at least one item');
  });

  it.each([
    ['not a list', 'Milk'],
    ['a list of strings', ['Milk']],
    ['an item without text', [{ done: true }]],
    ['done that is not true or false', [{ text: 'Milk', done: 'yes' }]],
  ])('rejects items that are %s', async (label, items) => {
    const res = await addChecklist(items);
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('items must be a list of { text, done } objects');
  });

  it('rejects more than 100 items and an unknown type', async () => {
    const tooMany = Array.from({ length: 101 }, (_, i) => ({ text: `Item ${i}` }));
    expect((await addChecklist(tooMany)).body.message).toBe(
      'A checklist can have at most 100 items'
    );
    const drawing = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title: 'T', type: 'drawing', content: 'x' });
    expect(drawing.status).toBe(400);
  });

  it('still adds text notes as before', async () => {
    const res = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title: 'Idea', content: 'Write it down' });

    expect(res.status).toBe(201);
    expect(res.body.note).toMatchObject({ type: 'text', content: 'Write it down', items: [] });
  });
});
