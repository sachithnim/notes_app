// Settings for the AI features ("Ask my notes" and related notes).
//
// AI_PROVIDER picks who does the work:
//   claude - real AI: Voyage AI embeddings + Claude answers. Needs
//            VOYAGE_API_KEY, plus Anthropic credentials (ANTHROPIC_API_KEY,
//            or an `ant auth login` profile on a developer's machine).
//   fake   - predictable stand-ins, for automated tests only. Free, no keys.
//   off    - (default) no AI: the AI routes answer 503 and the app hides them.
const PROVIDERS = ['claude', 'fake', 'off'];

function readAiConfig(env = process.env) {
  const provider = env.AI_PROVIDER || 'off';
  if (!PROVIDERS.includes(provider)) {
    throw new Error(`AI_PROVIDER must be one of: ${PROVIDERS.join(', ')} (got "${provider}")`);
  }
  if (provider === 'claude' && !env.VOYAGE_API_KEY) {
    throw new Error('AI_PROVIDER=claude needs VOYAGE_API_KEY (a model API key from MongoDB Atlas)');
  }

  return {
    provider,
    enabled: provider !== 'off',
    claudeModel: env.CLAUDE_MODEL || 'claude-opus-5-5',
    voyageModel: env.VOYAGE_MODEL || 'voyage-4-lite',
    voyageApiKey: env.VOYAGE_API_KEY,
    // Questions each user may ask per hour; every question costs money.
    rateLimit: Number(env.AI_RATE_LIMIT) || 20,
  };
}

module.exports = { readAiConfig, PROVIDERS };
