const mongoose = require('mongoose');
const Note = require('../src/models/note.model');
const db = require('./db');
const { embeddingKey, notesWithEmbeddings } = require('../src/ai/embeddings');
const { fakeEmbedder, fakeEmbedding } = require('../src/ai/fake');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const userId = new mongoose.Types.ObjectId();
const ai = { embedder: fakeEmbedder, embeddingModel: 'fake' };
const addNote = (fields) => Note.create({ title: 'T', content: 'C', userId, ...fields });
const stored = (id) => Note.findById(id).select('+embedding +embeddingKey').lean();

describe('embeddingKey', () => {
  it('changes when the text or the model changes', () => {
    const note = { title: 'A', content: 'B', tags: [] };
    const key = embeddingKey(note, 'm1');

    expect(embeddingKey({ ...note }, 'm1')).toBe(key);
    expect(embeddingKey({ ...note, content: 'C' }, 'm1')).not.toBe(key);
    expect(embeddingKey(note, 'm2')).not.toBe(key);
  });
});

describe('notesWithEmbeddings', () => {
  it("embeds the user's notes that have none, and saves them", async () => {
    const note = await addNote({ title: 'Trip', content: 'Budget for Rome' });
    jest.spyOn(fakeEmbedder, 'embed');

    const [result] = await notesWithEmbeddings(userId, ai);

    expect(fakeEmbedder.embed).toHaveBeenCalledWith(['Trip\n\nBudget for Rome'], 'document');
    expect(result.embedding).toEqual(fakeEmbedding('Trip\n\nBudget for Rome'));
    expect(await stored(note._id)).toMatchObject({ embedding: result.embedding });
  });

  it("doesn't embed notes again until they change", async () => {
    const kept = await addNote({ title: 'Kept' });
    const edited = await addNote({ title: 'Edited' });
    await notesWithEmbeddings(userId, ai);
    await Note.updateOne({ _id: edited._id }, { content: 'New text' });
    jest.spyOn(fakeEmbedder, 'embed');

    await notesWithEmbeddings(userId, ai);
    await notesWithEmbeddings(userId, ai);

    expect(fakeEmbedder.embed).toHaveBeenCalledTimes(1);
    expect(fakeEmbedder.embed).toHaveBeenCalledWith(['Edited\n\nNew text'], 'document');
    expect((await stored(kept._id)).embedding).toBeDefined();
  });

  it("doesn't count making an embedding as an edit", async () => {
    const note = await addNote({ title: 'Old' });
    const before = (await Note.findById(note._id).lean()).updatedOn;

    await notesWithEmbeddings(userId, ai);

    expect((await Note.findById(note._id).lean()).updatedOn).toEqual(before);
  });

  it("leaves out notes in Trash and other users' notes", async () => {
    await addNote({ title: 'Mine' });
    await addNote({ title: 'Deleted', deletedAt: new Date() });
    await addNote({ title: 'Theirs', userId: new mongoose.Types.ObjectId() });

    const notes = await notesWithEmbeddings(userId, ai);

    expect(notes.map((n) => n.title)).toEqual(['Mine']);
  });
});

afterEach(() => jest.restoreAllMocks());
