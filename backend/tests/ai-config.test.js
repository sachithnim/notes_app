const { readAiConfig } = require('../src/config/ai');

describe('AI settings', () => {
  it('are off unless AI_PROVIDER says otherwise', () => {
    expect(readAiConfig({})).toMatchObject({ provider: 'off', enabled: false });
  });

  it('use Claude Opus 5.5, voyage-4-lite and 20 questions an hour by default', () => {
    expect(readAiConfig({ AI_PROVIDER: 'claude', VOYAGE_API_KEY: 'k' })).toEqual({
      provider: 'claude',
      enabled: true,
      claudeModel: 'claude-opus-5-5',
      voyageModel: 'voyage-4-lite',
      voyageApiKey: 'k',
      groqModel: 'openai/gpt-oss-120b',
      groqApiKey: undefined,
      rateLimit: 20,
    });
  });

  it('can be changed with environment variables', () => {
    const ai = readAiConfig({
      AI_PROVIDER: 'fake',
      CLAUDE_MODEL: 'claude-sonnet-5-5',
      VOYAGE_MODEL: 'voyage-4',
      AI_RATE_LIMIT: '5',
    });
    expect(ai).toMatchObject({
      enabled: true,
      claudeModel: 'claude-sonnet-5-5',
      voyageModel: 'voyage-4',
      rateLimit: 5,
    });
  });

  it('refuse an unknown provider', () => {
    expect(() => readAiConfig({ AI_PROVIDER: 'gpt' })).toThrow(
      'AI_PROVIDER must be one of: claude, groq, fake, off (got "gpt")'
    );
  });

  it('refuse real AI without a Voyage key', () => {
    expect(() => readAiConfig({ AI_PROVIDER: 'claude' })).toThrow('needs VOYAGE_API_KEY');
    expect(() => readAiConfig({ AI_PROVIDER: 'groq', GROQ_API_KEY: 'g' })).toThrow(
      'AI_PROVIDER=groq needs VOYAGE_API_KEY'
    );
  });

  it('use Groq with gpt-oss-120b when AI_PROVIDER=groq', () => {
    const ai = readAiConfig({ AI_PROVIDER: 'groq', VOYAGE_API_KEY: 'v', GROQ_API_KEY: 'g' });
    expect(ai).toMatchObject({
      provider: 'groq',
      enabled: true,
      groqModel: 'openai/gpt-oss-120b',
      groqApiKey: 'g',
    });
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
