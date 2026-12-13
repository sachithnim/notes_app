// Thrown when an AI provider (Voyage AI or Claude) can't be reached or
// answers with an error. Routes turn it into a 503: the problem is on the
// provider's side, not in the user's request.
class AiUnavailableError extends Error {
  constructor(message, { cause } = {}) {
    super(message, { cause });
    this.name = 'AiUnavailableError';
  }
}

module.exports = { AiUnavailableError };
