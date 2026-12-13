const mongoose = require('mongoose');
const Note = require('../src/models/note.model');

// validate() checks a document without a database.
const userId = new mongoose.Types.ObjectId();
const errorsOf = async (fields) => {
  try {
    await new Note({ title: 'T', userId, ...fields }).validate();
    return {};
  } catch (err) {
    return Object.fromEntries(Object.entries(err.errors).map(([path, e]) => [path, e.message]));
  }
};

describe('Note model', () => {
  it('is a text note unless it says otherwise', () => {
    expect(new Note({ title: 'T', content: 'C', userId }).type).toBe('text');
  });

  it('needs content when it is a text note', async () => {
    expect(await errorsOf({ content: '   ' })).toEqual({ content: 'Content is required' });
  });

  it('needs at least one item when it is a checklist', async () => {
    expect(await errorsOf({ type: 'checklist' })).toEqual({
      items: 'A checklist needs at least one item',
    });
  });

  it('accepts a checklist without content', async () => {
    expect(await errorsOf({ type: 'checklist', items: [{ text: 'Milk' }] })).toEqual({});
  });

  it('gives each item an id and starts it unticked', () => {
    const note = new Note({ title: 'T', userId, type: 'checklist', items: [{ text: ' Milk ' }] });
    expect(note.items[0]._id).toBeInstanceOf(mongoose.Types.ObjectId);
    expect(note.items[0]).toMatchObject({ text: 'Milk', done: false });
  });

  it('empties the other type\'s field, so a converted note keeps no leftovers', async () => {
    const checklist = new Note({ title: 'T', userId, type: 'checklist', content: 'old', items: [{ text: 'A' }] });
    await checklist.validate();
    expect(checklist.content).toBe('');

    const text = new Note({ title: 'T', userId, content: 'New', items: [{ text: 'A' }] });
    await text.validate();
    expect(text.items).toHaveLength(0);
  });

  it('rejects an unknown type, empty items and more than 100 items', async () => {
    expect((await errorsOf({ type: 'drawing', content: 'C' })).type).toMatch(/type must be one of/);
    expect(
      Object.keys(await errorsOf({ type: 'checklist', items: [{ text: '' }] }))
    ).toContain('items.0.text');
    const tooMany = Array.from({ length: 101 }, (_, i) => ({ text: `Item ${i}` }));
    expect((await errorsOf({ type: 'checklist', items: tooMany })).items).toBe(
      'A checklist can have at most 100 items'
    );
  });

  it('is not in Trash until it is deleted', () => {
    expect(new Note({ title: 'T', content: 'C', userId }).deletedAt).toBeNull();
  });

  it('is removed by MongoDB 30 days after it went to Trash', () => {
    const ttl = Note.schema.indexes().find(([fields]) => 'deletedAt' in fields);
    expect(ttl).toEqual([{ deletedAt: 1 }, expect.objectContaining({ expireAfterSeconds: 2592000 })]);
    expect(Note.TRASH_DAYS).toBe(30);
  });
});
