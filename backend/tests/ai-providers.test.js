const config = require('../src/config');
const { getAi } = require('../src/ai');
const { fakeEmbedder, fakeAnswerer } = require('../src/ai/fake');

afterEach(() => jest.restoreAllMocks());

const useProvider = (provider) =>
  jest.replaceProperty(config, 'ai', {
    ...config.ai,
    provider,
    voyageApiKey: 'test-key',
    voyageModel: 'voyage-4-lite',
    groqApiKey: 'groq-key',
    groqModel: 'openai/gpt-oss-120b',
  });

describe('getAi', () => {
  it('gives the fake providers for AI_PROVIDER=fake', () => {
    useProvider('fake');
    expect(getAi()).toEqual({
      embedder: fakeEmbedder,
      answerer: fakeAnswerer,
      embeddingModel: 'fake',
    });
  });

  it('gives Voyage and Groq for AI_PROVIDER=groq, made once', () => {
    useProvider('groq');

    const ai = getAi();

    expect(ai.embeddingModel).toBe('voyage-4-lite');
    expect(typeof ai.embedder.embed).toBe('function');
    expect(typeof ai.answerer.answer).toBe('function');
    expect(getAi()).toBe(ai);
  });

  it('gives null when AI is off', () => {
    useProvider('off');
    expect(getAi()).toBeNull();
  });
});
