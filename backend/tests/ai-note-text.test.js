const { noteText } = require('../src/ai/note-text');

describe('noteText', () => {
  it('is the title, the content and the tags', () => {
    expect(
      noteText({ title: 'Trip', type: 'text', content: 'Budget: 500', tags: ['travel', 'money'] })
    ).toBe('Trip\n\nBudget: 500\n\nTags: travel, money');
  });

  it('lists checklist items with their ticks', () => {
    const note = {
      title: 'Groceries',
      type: 'checklist',
      content: '',
      items: [
        { text: 'Milk', done: true },
        { text: 'Eggs', done: false },
      ],
      tags: [],
    };
    expect(noteText(note)).toBe('Groceries\n\n[x] Milk\n[ ] Eggs');
  });

  it('works for notes saved before types existed', () => {
    expect(noteText({ title: 'Old', content: 'Text' })).toBe('Old\n\nText');
  });
});
