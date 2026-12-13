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
      'AI_PROVIDER must be one of: claude, fake, off (got "gpt")'
    );
  });

  it('refuse real AI without a Voyage key', () => {
    expect(() => readAiConfig({ AI_PROVIDER: 'claude' })).toThrow('needs VOYAGE_API_KEY');
  });
});
