const request = require('supertest');
const express = require('express');
const app = require('../src/app');
const config = require('../src/config');
const db = require('./db');
const { signUp } = require('./helpers');
const { requireAi } = require('../src/middleware/require-ai');
const { errorHandler } = require('../src/middleware/error');
const { AiUnavailableError } = require('../src/ai/errors');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);
afterEach(() => jest.restoreAllMocks());

let cookie;
beforeEach(async () => {
  ({ cookie } = await signUp());
});

// Turns the AI off for one test.
const aiOff = () => jest.replaceProperty(config, 'ai', { ...config.ai, provider: 'off' });

describe('GET /ai/status', () => {
  it('says AI is on when a provider is set', async () => {
    const res = await request(app).get('/ai/status').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ error: false, enabled: true });
  });

  it('says AI is off without one', async () => {
    aiOff();
    const res = await request(app).get('/ai/status').set('Cookie', cookie);

    expect(res.body.enabled).toBe(false);
  });

  it('needs a login', async () => {
    expect((await request(app).get('/ai/status')).status).toBe(401);
  });
});

describe('AI route plumbing', () => {
  // A tiny app with one AI route, to test the shared pieces on their own.
  const miniApp = (handler) =>
    express()
      .get('/x', requireAi, handler)
      .use(errorHandler);

  it('answers 503 when AI is off, before the route runs', async () => {
    aiOff();
    const handler = jest.fn();

    const res = await request(miniApp(handler)).get('/x');

    expect(res.status).toBe(503);
    expect(res.body.message).toBe('The AI features are not set up on this server');
    expect(handler).not.toHaveBeenCalled();
  });

  it('gives the route the providers', async () => {
    const res = await request(miniApp((req, res) => res.json({ model: req.ai.embeddingModel }))).get(
      '/x'
    );

    expect(res.body).toEqual({ model: 'fake' });
  });

  it('turns a provider failure into a 503 that says nothing about it', async () => {
    const res = await request(
      miniApp(() => {
        throw new AiUnavailableError('Voyage AI answered 401 with key sk-123');
      })
    ).get('/x');

    expect(res.status).toBe(503);
    expect(res.body.message).toBe('The AI service is not available right now. Please try again later.');
    expect(JSON.stringify(res.body)).not.toContain('sk-123');
  });
});

describe('GET /related-notes/:noteId', () => {
  const add = async (title, content, extra = {}) => {
    const res = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title, content, ...extra });
    return res.body.note;
  };
  const related = (id) => request(app).get(`/related-notes/${id}`).set('Cookie', cookie);
  const titles = (res) => res.body.notes.map((n) => n.title);

  it('lists the most similar notes first, and leaves out unrelated ones', async () => {
    const fence = await add('Paint the fence', 'White paint for the garden fence');
    await add('Fence paint shop', 'Buy white paint for the fence');
    await add('Garden fence', 'Fix the garden fence');
    await add('Cake', 'Chocolate cake recipe with eggs');

    const res = await related(fence._id);

    expect(res.status).toBe(200);
    expect(titles(res)).toEqual(['Fence paint shop', 'Garden fence']);
    expect(res.body.notes[0]).not.toHaveProperty('embedding');
    expect(res.body.notes[0]).not.toHaveProperty('embeddingKey');
  });

  it('shows at most 3', async () => {
    const first = await add('Paint fence 0', 'paint fence');
    for (let i = 1; i <= 4; i += 1) await add(`Paint fence ${i}`, 'paint fence');

    expect((await related(first._id)).body.notes).toHaveLength(3);
  });

  it('leaves out notes in Trash, and answers 404 for one', async () => {
    const fence = await add('Paint the fence', 'paint fence');
    const deleted = await add('Fence paint', 'paint fence');
    await request(app).delete(`/delete-note/${deleted._id}`).set('Cookie', cookie);

    expect(titles(await related(fence._id))).toEqual([]);
    expect((await related(deleted._id)).status).toBe(404);
  });

  it("answers 404 for someone else's note", async () => {
    const fence = await add('Paint the fence', 'paint fence');
    ({ cookie } = await signUp('other@example.com'));

    expect((await related(fence._id)).status).toBe(404);
  });

  it('answers 503 when the embedding provider is down', async () => {
    const fence = await add('Paint the fence', 'paint fence');
    const { fakeEmbedder } = require('../src/ai/fake');
    jest.spyOn(fakeEmbedder, 'embed').mockRejectedValue(new AiUnavailableError('down'));

    expect((await related(fence._id)).status).toBe(503);
  });
});

describe('POST /ask-notes', () => {
  const { fakeAnswerer, fakeEmbedder } = require('../src/ai/fake');
  const add = async (title, content) => {
    const res = await request(app)
      .post('/add-note')
      .set('Cookie', cookie)
      .send({ title, content });
    return res.body.note;
  };
  const ask = (question) =>
    request(app).post('/ask-notes').set('Cookie', cookie).send({ question });

  it('answers from the closest notes and returns the cited ones', async () => {
    await add('Trip budget', 'The trip budget is 500 euros');
    await add('Cake', 'Chocolate cake recipe');
    jest.spyOn(fakeAnswerer, 'answer');

    const res = await ask('  What is the trip budget?  ');

    expect(res.status).toBe(200);
    expect(res.body.answer).toBe('From your notes: Trip budget.');
    expect(res.body.notes.map((n) => n.title)).toEqual(['Trip budget']);
    expect(res.body.notes[0]).not.toHaveProperty('embedding');
    const { question, notes } = fakeAnswerer.answer.mock.calls[0][0];
    expect(question).toBe('What is the trip budget?');
    expect(notes[0]).toEqual({
      id: expect.any(String),
      title: 'Trip budget',
      text: 'Trip budget\n\nThe trip budget is 500 euros',
    });
    // The cake note shares no words with the question, so it isn't sent.
    expect(notes.map((n) => n.title)).toEqual(['Trip budget']);
  });

  it('embeds the question as a query', async () => {
    await add('Trip budget', 'The trip budget is 500 euros');
    jest.spyOn(fakeEmbedder, 'embed');

    await ask('trip budget?');

    expect(fakeEmbedder.embed).toHaveBeenLastCalledWith(['trip budget?'], 'query');
  });

  it("says nothing was found, without asking the model, when no note is related", async () => {
    await add('Cake', 'Chocolate cake recipe');
    jest.spyOn(fakeAnswerer, 'answer');

    const res = await ask('trip budget?');

    expect(res.body).toEqual({
      error: false,
      answer: "I couldn't find anything about that in your notes.",
      notes: [],
    });
    expect(fakeAnswerer.answer).not.toHaveBeenCalled();
  });

  it('never uses notes in Trash', async () => {
    const note = await add('Trip budget', 'The trip budget is 500 euros');
    await request(app).delete(`/delete-note/${note._id}`).set('Cookie', cookie);

    expect((await ask('trip budget?')).body.notes).toEqual([]);
  });

  it.each([
    [undefined, 'Please type a question'],
    ['   ', 'Please type a question'],
    [42, 'Please type a question'],
    ['x'.repeat(501), 'A question can be at most 500 characters'],
  ])('answers 400 for the question %j', async (question, message) => {
    const res = await ask(question);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe(message);
  });

  it('answers 503 when the answering model is unavailable', async () => {
    await add('Trip budget', 'The trip budget is 500 euros');
    jest.spyOn(fakeAnswerer, 'answer').mockRejectedValue(new AiUnavailableError('down'));

    expect((await ask('trip budget?')).status).toBe(503);
  });

  it('says the AI is busy when a provider is rate-limited', async () => {
    await add('Trip budget', 'The trip budget is 500 euros');
    jest
      .spyOn(fakeAnswerer, 'answer')
      .mockRejectedValue(new AiUnavailableError('Groq answered 429', { busy: true }));

    const res = await ask('trip budget?');

    expect(res.status).toBe(503);
    expect(res.body.message).toBe('The AI is busy right now. Please try again in a minute.');
  });

  it('answers 503 when AI is off', async () => {
    aiOff();

    expect((await ask('trip budget?')).status).toBe(503);
  });
});
