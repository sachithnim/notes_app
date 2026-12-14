// A stand-in for the SDK: the real client looks for credentials in the
// background (environment, then profiles on disk), which a unit test must not.
jest.mock('@anthropic-ai/sdk', () => jest.fn());

const Anthropic = require('@anthropic-ai/sdk');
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
    claudeModel: 'claude-opus-5-5',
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

  it('gives Voyage and Claude for AI_PROVIDER=claude, made once', () => {
    useProvider('claude');

    const ai = getAi();

    expect(ai.embeddingModel).toBe('voyage-4-lite');
    expect(typeof ai.embedder.embed).toBe('function');
    expect(typeof ai.answerer.answer).toBe('function');
    expect(getAi()).toBe(ai);
    expect(Anthropic).toHaveBeenCalledTimes(1);
  });

  it('gives Voyage and Groq for AI_PROVIDER=groq, made once, apart from Claude', () => {
    useProvider('groq');

    const ai = getAi();

    expect(ai.embeddingModel).toBe('voyage-4-lite');
    expect(typeof ai.embedder.embed).toBe('function');
    expect(typeof ai.answerer.answer).toBe('function');
    expect(getAi()).toBe(ai);
    useProvider('claude');
    expect(getAi()).not.toBe(ai);
  });

  it('gives null when AI is off', () => {
    useProvider('off');
    expect(getAi()).toBeNull();
  });
});
