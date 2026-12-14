// Settings for the AI features ("Ask my notes" and related notes).
//
// AI_PROVIDER picks who does the work:
//   claude - real AI: Voyage AI embeddings + Claude answers. Needs
//            VOYAGE_API_KEY, plus Anthropic credentials (ANTHROPIC_API_KEY,
//            or an `ant auth login` profile on a developer's machine).
//   groq   - real AI on free plans: Voyage AI embeddings + answers from an
//            open model on Groq. Needs VOYAGE_API_KEY and GROQ_API_KEY.
//   fake   - predictable stand-ins, for automated tests only. Free, no keys.
//   off    - (default) no AI: the AI routes answer 503 and the app hides them.
const PROVIDERS = ['claude', 'groq', 'fake', 'off'];
// The ones that call real services, and so need a Voyage AI key.
const REAL_PROVIDERS = ['claude', 'groq'];

function readAiConfig(env = process.env) {
  const provider = env.AI_PROVIDER || 'off';
  if (!PROVIDERS.includes(provider)) {
    throw new Error(`AI_PROVIDER must be one of: ${PROVIDERS.join(', ')} (got "${provider}")`);
  }
  if (REAL_PROVIDERS.includes(provider) && !env.VOYAGE_API_KEY) {
    throw new Error(
      `AI_PROVIDER=${provider} needs VOYAGE_API_KEY (a model API key from MongoDB Atlas)`
    );
  }
  if (provider === 'groq' && !env.GROQ_API_KEY) {
    throw new Error('AI_PROVIDER=groq needs GROQ_API_KEY (a free key from console.groq.com)');
  }

  return {
    provider,
    enabled: provider !== 'off',
    claudeModel: env.CLAUDE_MODEL || 'claude-opus-5-5',
    voyageModel: env.VOYAGE_MODEL || 'voyage-4-lite',
    voyageApiKey: env.VOYAGE_API_KEY,
    groqModel: env.GROQ_MODEL || 'openai/gpt-oss-120b',
    groqApiKey: env.GROQ_API_KEY,
    // Questions each user may ask per hour; every question costs money.
    rateLimit: Number(env.AI_RATE_LIMIT) || 20,
  };
}

module.exports = { readAiConfig, PROVIDERS };
