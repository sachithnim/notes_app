// Voyage AI or Groq failed; the error handler turns it into a 503.
class AiUnavailableError extends Error {
  constructor(message, { cause } = {}) {
    super(message, { cause });
    this.name = 'AiUnavailableError';
  }
}

module.exports = { AiUnavailableError };
