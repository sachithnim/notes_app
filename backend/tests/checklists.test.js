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

describe('editing a checklist', () => {
  const edit = (id, body) =>
    request(app).put(`/edit-note/${id}`).set('Cookie', cookie).send(body);

  it('replaces the items, keeping the ids of the ones that stay', async () => {
    const { note } = (await addChecklist([{ text: 'Milk' }, { text: 'Eggs' }])).body;
    const [milk] = note.items;

    const res = await edit(note._id, {
      items: [{ ...milk, done: true }, { text: 'Bread' }],
    });

    expect(res.status).toBe(200);
    expect(res.body.note.items).toEqual([
      { _id: milk._id, text: 'Milk', done: true },
      { _id: expect.any(String), text: 'Bread', done: false },
    ]);
  });

  it('turns a text note into a checklist', async () => {
    const text = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title: 'List', content: 'Milk\nEggs' });

    const res = await edit(text.body.note._id, {
      type: 'checklist',
      content: '',
      items: [{ text: 'Milk' }, { text: 'Eggs' }],
    });

    expect(res.status).toBe(200);
    expect(res.body.note).toMatchObject({ type: 'checklist', content: '' });
    expect(res.body.note.items).toHaveLength(2);
  });

  it('turns a checklist into a text note', async () => {
    const { note } = (await addChecklist([{ text: 'Milk' }])).body;

    const res = await edit(note._id, { type: 'text', content: 'Milk' });

    expect(res.body.note).toMatchObject({ type: 'text', content: 'Milk', items: [] });
  });

  it('refuses to leave a checklist without items, or a text note without content', async () => {
    const { note } = (await addChecklist([{ text: 'Milk' }])).body;

    expect((await edit(note._id, { items: [] })).body.message).toBe(
      'A checklist needs at least one item'
    );
    expect((await edit(note._id, { type: 'text' })).body.message).toBe('Content is required');
  });

  it('rejects items of the wrong shape', async () => {
    const { note } = (await addChecklist([{ text: 'Milk' }])).body;
    const res = await edit(note._id, { items: [{ text: 'Milk', _id: 'not-an-id' }] });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('items must be a list of { text, done } objects');
  });
});
