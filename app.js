const express = require('express');

function createApp(db) {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.get('/users', (_req, res) => {
    res.send(`<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Register a user</title>
<style>
  body { margin: 0; background: #eef3f8; color: #203047; font: 1rem system-ui; }
  main { max-width: 24rem; margin: 12vh auto; padding: 2rem; background: white; border-radius: 1rem; }
  h1 { margin-top: 0; }
  label, input { display: block; }
  input { box-sizing: border-box; width: 100%; margin: .4rem 0 1rem; padding: .65rem; font: inherit; }
  button { padding: .65rem 1rem; background: #234b85; color: white; border: 0; border-radius: .4rem; font: inherit; cursor: pointer; }
</style>
<main>
  <h1>Register a user</h1>
  <form action="/users" method="post">
    <label for="name">Name</label>
    <input id="name" name="name" autocomplete="name" required>
    <label for="email">Email</label>
    <input id="email" name="email" type="email" autocomplete="email" required>
    <button type="submit">Register</button>
  </form>
</main>
</html>`);
  });

  app.post('/users', async (req, res) => {
    const { name, email } = req.body ?? {};

    if (typeof name !== 'string' || !name.trim() ||
        typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ message: 'Name and email are required' });
    }

    try {
      const result = await db.query(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, name, email',
        [name.trim(), email.trim()]
      );
      return res.status(201).json(result.rows[0]);
    } catch (error) {
      if (error.code === '23505') {
        return res.status(409).json({ message: 'Email already registered' });
      }
      throw error;
    }
  });

  return app;
}

module.exports = createApp;
