const { before, after, test } = require('node:test');
const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { Pool } = require('pg');
const request = require('supertest');
const createApp = require('../app');

const connectionString = process.env.TEST_DATABASE_URL;
assert.ok(connectionString, 'Set TEST_DATABASE_URL to a PostgreSQL test database');

const db = new Pool({ connectionString, connectionTimeoutMillis: 5000 });
const app = createApp(db);

before(async () => {
  const schema = readFileSync(join(__dirname, '../schema.sql'), 'utf8');
  await db.query(schema);
});

after(async () => {
  await db.end();
});

test('POST /users creates a user and saves it in PostgreSQL', async (t) => {
  const name = 'Test User';
  const email = `test-${randomUUID()}@example.com`;

  t.after(async () => {
    await db.query('DELETE FROM users WHERE email = $1', [email]);
  });

  const response = await request(app)
    .post('/users')
    .send({ name, email })
    .expect(201);

  assert.ok(Number.isInteger(response.body.id));
  assert.deepEqual(response.body, { id: response.body.id, name, email });

  const result = await db.query(
    'SELECT id, name, email FROM users WHERE email = $1',
    [email]
  );

  assert.deepEqual(result.rows, [response.body]);
});
