// Voyage AI or Groq failed; the error handler turns it into a 503.
// busy: the provider's rate limit (429), so trying again soon will work.
class AiUnavailableError extends Error {
  constructor(message, { cause, busy = false } = {}) {
    super(message, { cause });
    this.name = 'AiUnavailableError';
    this.busy = busy;
  }
}

module.exports = { AiUnavailableError };
