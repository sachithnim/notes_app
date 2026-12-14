const Anthropic = require('@anthropic-ai/sdk');
const config = require('../config');
const { fakeEmbedder, fakeAnswerer } = require('./fake');
const { createVoyageEmbedder } = require('./voyage');
const { createClaudeAnswerer } = require('./claude');
const { createGroqAnswerer } = require('./groq');

// The real providers, made on first use and then reused.
const real = {};

// The AI providers for AI_PROVIDER (see src/config/ai.js), or null when the
// AI features are off. Reads the settings on every call, so tests can switch
// providers. The real clients are made once and reused.
function getAi() {
  const { provider, voyageApiKey, voyageModel, claudeModel, groqApiKey, groqModel } = config.ai;
  if (provider === 'fake') {
    return { embedder: fakeEmbedder, answerer: fakeAnswerer, embeddingModel: 'fake' };
  }
  if (provider === 'claude' || provider === 'groq') {
    real[provider] ??= {
      // Both use Voyage AI to find the notes; they differ in who answers.
      embedder: createVoyageEmbedder({ apiKey: voyageApiKey, model: voyageModel }),
      answerer:
        provider === 'claude'
          ? // new Anthropic() finds credentials itself: ANTHROPIC_API_KEY, or
            // an `ant auth login` profile on a developer's machine.
            createClaudeAnswerer({ client: new Anthropic(), model: claudeModel })
          : createGroqAnswerer({ apiKey: groqApiKey, model: groqModel }),
      embeddingModel: voyageModel,
    };
    return real[provider];
  }
  return null;
}

module.exports = { getAi };
