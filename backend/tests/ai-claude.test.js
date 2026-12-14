const Anthropic = require('@anthropic-ai/sdk');
const { createClaudeAnswerer, SYSTEM_PROMPT } = require('../src/ai/claude');

// A stand-in for the Anthropic client that returns `response`.
function fakeClient(response) {
  return { beta: { messages: { create: jest.fn(async () => response) } } };
}

const notes = [
  { id: 'n1', title: 'Trip', text: 'Trip\n\nBudget: 500 euros' },
  { id: 'n2', title: 'Hotels', text: 'Hotels\n\nHotel Roma, 80 a night' },
  { id: 'n3', title: 'Cake', text: 'Cake\n\nChocolate' },
];

const cite = (index) => ({ type: 'char_location', document_index: index, cited_text: '...' });

describe('Claude answerer', () => {
  it('sends each note as a cited document, then the question', async () => {
    const client = fakeClient({ stop_reason: 'end_turn', content: [] });
    const claude = createClaudeAnswerer({ client, model: 'claude-opus-5-5' });

    await claude.answer({ question: 'What is the budget?', notes });

    const request = client.beta.messages.create.mock.calls[0][0];
    expect(request).toMatchObject({
      model: 'claude-opus-5-5',
      system: SYSTEM_PROMPT,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    const content = request.messages[0].content;
    expect(content).toHaveLength(4);
    expect(content[0]).toEqual({
      type: 'document',
      source: { type: 'text', media_type: 'text/plain', data: 'Trip\n\nBudget: 500 euros' },
      title: 'Trip',
      citations: { enabled: true },
    });
    expect(content[3]).toEqual({ type: 'text', text: 'What is the budget?' });
  });

  it('joins the text of the answer and lists the cited notes once each, in order', async () => {
    const client = fakeClient({
      stop_reason: 'end_turn',
      content: [
        { type: 'thinking', thinking: '' },
        { type: 'text', text: 'Your budget is ', citations: null },
        { type: 'text', text: '500 euros', citations: [cite(0)] },
        { type: 'text', text: ', and Hotel Roma costs 80 a night.', citations: [cite(1), cite(0)] },
      ],
    });
    const claude = createClaudeAnswerer({ client, model: 'm' });

    const result = await claude.answer({ question: 'Budget?', notes });

    expect(result).toEqual({
      answer: 'Your budget is 500 euros, and Hotel Roma costs 80 a night.',
      citedIds: ['n1', 'n2'],
    });
  });

  it('reports a refusal as AiRefusedError', async () => {
    const claude = createClaudeAnswerer({
      client: fakeClient({ stop_reason: 'refusal', content: [] }),
      model: 'm',
    });

    await expect(claude.answer({ question: 'x', notes })).rejects.toMatchObject({
      name: 'AiRefusedError',
    });
  });

  it('reports an API failure as AI unavailable', async () => {
    const client = {
      beta: {
        messages: {
          create: jest.fn(async () => {
            throw new Anthropic.APIConnectionError({ message: 'Connection error.' });
          }),
        },
      },
    };
    const claude = createClaudeAnswerer({ client, model: 'm' });

    await expect(claude.answer({ question: 'x', notes })).rejects.toMatchObject({
      name: 'AiUnavailableError',
      message: 'Claude request failed (no response)',
    });
  });

  it('reports missing credentials as AI unavailable', async () => {
    const client = {
      beta: {
        messages: {
          create: jest.fn(async () => {
            throw new Anthropic.CredentialsError('Could not resolve authentication method.');
          }),
        },
      },
    };
    const claude = createClaudeAnswerer({ client, model: 'm' });

    await expect(claude.answer({ question: 'x', notes })).rejects.toMatchObject({
      name: 'AiUnavailableError',
      message: 'Claude has no credentials (set ANTHROPIC_API_KEY)',
    });
  });

  it('passes on errors that are not from the API', async () => {
    const client = {
      beta: {
        messages: {
          create: jest.fn(async () => {
            throw new TypeError('bug');
          }),
        },
      },
    };
    const claude = createClaudeAnswerer({ client, model: 'm' });

    await expect(claude.answer({ question: 'x', notes })).rejects.toThrow(TypeError);
  });
});
