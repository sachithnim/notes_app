// A note as plain text, the way the AI reads it: the title, then the
// content (or the checklist, one "[x] item" per line), then the tags.
// Embeddings are made from this text, and Claude gets it as the note.
function noteText(note) {
  const body =
    note.type === 'checklist'
      ? note.items.map((item) => `[${item.done ? 'x' : ' '}] ${item.text}`).join('\n')
      : note.content;
  const parts = [note.title, body];
  if (note.tags?.length) parts.push(`Tags: ${note.tags.join(', ')}`);
  return parts.filter(Boolean).join('\n\n');
}

module.exports = { noteText };
