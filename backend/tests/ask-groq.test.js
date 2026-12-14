const request = require('supertest');
const app = require('../src/app');
const config = require('../src/config');
const db = require('./db');
const { signUp } = require('./helpers');
const { ENDPOINT: VOYAGE } = require('../src/ai/voyage');
const { ENDPOINT: GROQ } = require('../src/ai/groq');
const { fakeEmbedding } = require('../src/ai/fake');

beforeAll(db.connect);
afterEach(db.clear);
afterAll(db.close);

const json = (body) => ({ ok: true, status: 200, json: async () => body });

// Stands in for Voyage AI and Groq, so the real modules run without the network.
const fetchMock = jest.fn(async (url, { body }) => {
  const sent = JSON.parse(body);
  if (url === VOYAGE) {
    return json({
      data: sent.input.map((text, index) => ({ index, embedding: fakeEmbedding(text) })),
    });
  }
  if (url === GROQ) {
    const reply = { answer: 'Your fence paint is Oak Brown.', sources: [1] };
    return json({
      choices: [{ finish_reason: 'stop', message: { content: JSON.stringify(reply) } }],
    });
  }
  throw new Error(`Unexpected fetch to ${url}`);
});

beforeAll(() => {
  jest.spyOn(global, 'fetch').mockImplementation(fetchMock);
  jest.replaceProperty(config, 'ai', {
    ...config.ai,
    provider: 'groq',
    voyageApiKey: 'voyage-key',
    groqApiKey: 'groq-key',
  });
});

describe('POST /ask-notes with AI_PROVIDER=groq', () => {
  it('finds the notes with Voyage, answers with Groq and returns the cited note', async () => {
    const { cookie } = await signUp();
    const add = (title, content) =>
      request(app).post('/add-note').set('Cookie', cookie).send({ title, content });
    await add('Fence paint', 'The fence paint colour is Oak Brown');
    await add('Cake', 'Chocolate cake recipe');

    const res = await request(app)
      .post('/ask-notes')
      .set('Cookie', cookie)
      .send({ question: 'Which fence paint colour?' });

    expect(res.status).toBe(200);
    expect(res.body.answer).toBe('Your fence paint is Oak Brown.');
    expect(res.body.notes.map((note) => note.title)).toEqual(['Fence paint']);
    const groqCall = fetchMock.mock.calls.find(([url]) => url === GROQ);
    expect(groqCall[1].headers.Authorization).toBe('Bearer groq-key');
    expect(JSON.parse(groqCall[1].body).messages[1].content).toContain('Oak Brown');
  });
});
