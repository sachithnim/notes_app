// Real requests against the API, with every response checked against the
// OpenAPI spec, so the docs can't drift from what the API really sends.
const request = require('supertest');
const app = require('../src/app');
const db = require('./db');
const { createContract } = require('./openapi-contract');
const { PASSWORD, loginCookie } = require('./helpers');

let expectToMatch;
beforeAll(async () => {
  await db.connect();
  expectToMatch = await createContract();
});
afterEach(db.clear);
afterAll(db.close);

async function signUp() {
  const res = await request(app)
    .post('/create-account')
    .send({ fullName: 'Jane Doe', email: 'jane@example.com', password: PASSWORD });
  return { res, cookie: loginCookie(res) };
}

describe('responses match the OpenAPI spec', () => {
  it('account routes', async () => {
    const { res: created, cookie } = await signUp();
    expectToMatch(created, 'post', '/create-account');

    expectToMatch(await signUp().then(({ res }) => res), 'post', '/create-account'); // 409
    expectToMatch(
      await request(app).post('/login').send({ email: 'jane@example.com', password: PASSWORD }),
      'post',
      '/login'
    );
    expectToMatch(
      await request(app).post('/login').send({ email: 'jane@example.com', password: 'wrong-pass' }),
      'post',
      '/login'
    );
    expectToMatch(await request(app).get('/get-user').set('Cookie', cookie), 'get', '/get-user');
    expectToMatch(await request(app).get('/get-user'), 'get', '/get-user'); // 401
    expectToMatch(await request(app).post('/logout'), 'post', '/logout');
  });

  it('note routes', async () => {
    const { cookie } = await signUp();
    const auth = (req) => req.set('Cookie', cookie);

    const added = await auth(request(app).post('/add-note')).send({
      title: 'Groceries',
      content: 'Milk',
      tags: ['home'],
      color: 'green',
    });
    expectToMatch(added, 'post', '/add-note');
    const id = added.body.note._id;

    expectToMatch(await auth(request(app).post('/add-note')).send({}), 'post', '/add-note'); // 400
    expectToMatch(
      await auth(request(app).put(`/edit-note/${id}`)).send({ title: 'Shopping' }),
      'put',
      '/edit-note/{noteId}'
    );
    expectToMatch(
      await auth(request(app).put('/edit-note/0123456789abcdef01234567')).send({ title: 'x' }),
      'put',
      '/edit-note/{noteId}'
    ); // 404
    expectToMatch(
      await auth(request(app).put(`/update-note-pinned/${id}`)).send({ isPinned: true }),
      'put',
      '/update-note-pinned/{noteId}'
    );
    expectToMatch(
      await auth(request(app).put(`/update-note-archived/${id}`)).send({ isArchived: true }),
      'put',
      '/update-note-archived/{noteId}'
    );
    expectToMatch(
      await auth(request(app).get('/get-all-notes')).query({ archived: true, limit: 5 }),
      'get',
      '/get-all-notes'
    );
    expectToMatch(
      await auth(request(app).get('/get-all-notes')).query({ limit: 500 }),
      'get',
      '/get-all-notes'
    ); // 400
    expectToMatch(
      await auth(request(app).get('/search-notes')).query({ query: 'shop', archived: true }),
      'get',
      '/search-notes'
    );
    expectToMatch(
      await auth(request(app).delete(`/delete-note/${id}`)),
      'delete',
      '/delete-note/{noteId}'
    );
  });

  it('checklist routes', async () => {
    const { cookie } = await signUp();
    const auth = (req) => req.set('Cookie', cookie);

    const added = await auth(request(app).post('/add-note')).send({
      title: 'Groceries',
      type: 'checklist',
      items: [{ text: 'Milk' }, { text: 'Eggs', done: true }],
    });
    expectToMatch(added, 'post', '/add-note');
    const { _id: id, items } = added.body.note;

    expectToMatch(
      await auth(request(app).put(`/update-note-item/${id}/${items[0]._id}`)).send({ done: true }),
      'put',
      '/update-note-item/{noteId}/{itemId}'
    );
    expectToMatch(
      await auth(request(app).put(`/update-note-item/${id}/0123456789abcdef01234567`)).send({
        done: true,
      }),
      'put',
      '/update-note-item/{noteId}/{itemId}'
    ); // 404
    expectToMatch(
      await auth(request(app).put(`/edit-note/${id}`)).send({ type: 'text', content: 'Milk' }),
      'put',
      '/edit-note/{noteId}'
    );
  });

  it('trash routes', async () => {
    const { cookie } = await signUp();
    const auth = (req) => req.set('Cookie', cookie);
    const added = await auth(request(app).post('/add-note')).send({ title: 'Old', content: 'Text' });
    const { _id: id } = added.body.note;

    expectToMatch(
      await auth(request(app).delete(`/delete-note/${id}`)),
      'delete',
      '/delete-note/{noteId}'
    );
    expectToMatch(
      await auth(request(app).get('/get-all-notes')).query({ trashed: true }),
      'get',
      '/get-all-notes'
    );
    expectToMatch(
      await auth(request(app).put(`/restore-note/${id}`)),
      'put',
      '/restore-note/{noteId}'
    );
    expectToMatch(
      await auth(request(app).put(`/restore-note/${id}`)),
      'put',
      '/restore-note/{noteId}'
    ); // 404

    await auth(request(app).delete(`/delete-note/${id}`));
    expectToMatch(
      await auth(request(app).delete(`/delete-note-forever/${id}`)),
      'delete',
      '/delete-note-forever/{noteId}'
    );
    expectToMatch(
      await auth(request(app).delete(`/delete-note-forever/${id}`)),
      'delete',
      '/delete-note-forever/{noteId}'
    ); // 404
    expectToMatch(await auth(request(app).delete('/empty-trash')), 'delete', '/empty-trash');
  });

  it('AI routes', async () => {
    const { cookie } = await signUp();
    const auth = (req) => req.set('Cookie', cookie);

    expectToMatch(await auth(request(app).get('/ai/status')), 'get', '/ai/status');
    const add = (title, content) =>
      auth(request(app).post('/add-note')).send({ title, content }).then((r) => r.body.note);
    const fence = await add('Paint the fence', 'White paint for the garden fence');
    await add('Fence paint', 'Buy paint for the fence');

    expectToMatch(
      await auth(request(app).get(`/related-notes/${fence._id}`)),
      'get',
      '/related-notes/{noteId}'
    );
    expectToMatch(
      await auth(request(app).get('/related-notes/0123456789abcdef01234567')),
      'get',
      '/related-notes/{noteId}'
    ); // 404
    expectToMatch(
      await auth(request(app).post('/ask-notes')).send({ question: 'Which fence paint?' }),
      'post',
      '/ask-notes'
    );
    expectToMatch(
      await auth(request(app).post('/ask-notes')).send({ question: 'chocolate cake?' }),
      'post',
      '/ask-notes'
    ); // nothing found
    expectToMatch(
      await auth(request(app).post('/ask-notes')).send({ question: ' ' }),
      'post',
      '/ask-notes'
    ); // 400
  });

  it('profile routes', async () => {
    const { cookie } = await signUp();
    const auth = (req) => req.set('Cookie', cookie);

    expectToMatch(await auth(request(app).patch('/me')).send({ fullName: 'Jane Smith' }), 'patch', '/me');
    const changed = await auth(request(app).put('/me/password')).send({
      currentPassword: PASSWORD,
      newPassword: 'another123',
    });
    expectToMatch(changed, 'put', '/me/password');
    const fresh = (req) => req.set('Cookie', loginCookie(changed));

    expectToMatch(
      await fresh(request(app).delete('/me')).send({ password: 'wrong-pass' }),
      'delete',
      '/me'
    ); // 400
    expectToMatch(await fresh(request(app).post('/logout-all')), 'post', '/logout-all');
  });

  it('system routes', async () => {
    expectToMatch(await request(app).get('/health'), 'get', '/health');
    expectToMatch(await request(app).get('/'), 'get', '/');
  });
});
