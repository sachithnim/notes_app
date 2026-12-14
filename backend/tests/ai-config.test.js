const { readAiConfig } = require('../src/config/ai');

describe('AI settings', () => {
  it('are off unless AI_PROVIDER says otherwise', () => {
    expect(readAiConfig({})).toMatchObject({ provider: 'off', enabled: false });
  });

  it('use gpt-oss-120b, voyage-4-lite and 20 questions an hour by default', () => {
    expect(readAiConfig({ AI_PROVIDER: 'groq', VOYAGE_API_KEY: 'v', GROQ_API_KEY: 'g' })).toEqual({
      provider: 'groq',
      enabled: true,
      voyageModel: 'voyage-4-lite',
      voyageApiKey: 'v',
      groqModel: 'openai/gpt-oss-120b',
      groqApiKey: 'g',
      rateLimit: 20,
    });
  });

  it('can be changed with environment variables', () => {
    const ai = readAiConfig({
      AI_PROVIDER: 'fake',
      VOYAGE_MODEL: 'voyage-4',
      AI_RATE_LIMIT: '5',
    });
    expect(ai).toMatchObject({
      enabled: true,
      voyageModel: 'voyage-4',
      rateLimit: 5,
    });
  });

  it('refuse an unknown provider', () => {
    expect(() => readAiConfig({ AI_PROVIDER: 'gpt' })).toThrow(
      'AI_PROVIDER must be one of: groq, fake, off (got "gpt")'
    );
  });

  it('refuse real AI without a Voyage key', () => {
    expect(() => readAiConfig({ AI_PROVIDER: 'groq', GROQ_API_KEY: 'g' })).toThrow(
      'AI_PROVIDER=groq needs VOYAGE_API_KEY'
    );
  });

  it('let GROQ_MODEL pick another Groq model', () => {
    expect(
      readAiConfig({
        AI_PROVIDER: 'groq',
        VOYAGE_API_KEY: 'v',
        GROQ_API_KEY: 'g',
        GROQ_MODEL: 'openai/gpt-oss-20b',
      }).groqModel
    ).toBe('openai/gpt-oss-20b');
  });

  it('refuse Groq without a Groq key', () => {
    expect(() => readAiConfig({ AI_PROVIDER: 'groq', VOYAGE_API_KEY: 'v' })).toThrow(
      'AI_PROVIDER=groq needs GROQ_API_KEY'
    );
  });
});
