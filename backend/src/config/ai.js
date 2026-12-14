// AI_PROVIDER: groq (Voyage AI + Groq), fake (automated tests) or off (default).
const PROVIDERS = ['groq', 'fake', 'off'];

function readAiConfig(env = process.env) {
  const provider = env.AI_PROVIDER || 'off';
  if (!PROVIDERS.includes(provider)) {
    throw new Error(`AI_PROVIDER must be one of: ${PROVIDERS.join(', ')} (got "${provider}")`);
  }
  if (provider === 'groq' && !env.VOYAGE_API_KEY) {
    throw new Error('AI_PROVIDER=groq needs VOYAGE_API_KEY (a model API key from MongoDB Atlas)');
  }
  if (provider === 'groq' && !env.GROQ_API_KEY) {
    throw new Error('AI_PROVIDER=groq needs GROQ_API_KEY (a free key from console.groq.com)');
  }

  return {
    provider,
    enabled: provider !== 'off',
    voyageModel: env.VOYAGE_MODEL || 'voyage-4-lite',
    voyageApiKey: env.VOYAGE_API_KEY,
    groqModel: env.GROQ_MODEL || 'openai/gpt-oss-120b',
    groqApiKey: env.GROQ_API_KEY,
    // Questions per user per hour.
    rateLimit: Number(env.AI_RATE_LIMIT) || 20,
  };
}

module.exports = { readAiConfig, PROVIDERS };
