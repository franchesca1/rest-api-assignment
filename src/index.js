// src/index.js
const express = require('express');
const { randomUUID } = require('crypto');

const app = express();
app.use(express.json());

// In-memory storage (array as required)
const users = [];

// Helpers
const findIndexById = (id) => users.findIndex((u) => u.id === id);
const isMissing = (v) => v === undefined || v === null || String(v).trim() === '';

/**
 * 1) Create a User
 * POST /users
 * Body: { name, email }
 * 201 -> { id, name, email }
 * 400 if missing fields
 */
app.post('/users', (req, res) => {
  const { name, email } = req.body || {};
  if (isMissing(name) || isMissing(email)) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  const user = { id: randomUUID(), name: String(name), email: String(email) };
  users.push(user);
  // Location is optional but nice to have
  res.status(201).location(`/users/${user.id}`).json(user);
});

/**
 * 2) Retrieve a User
 * GET /users/:id
 * 200 -> { id, name, email }
 * 404 if not found
 */
app.get('/users/:id', (req, res) => {
  const { id } = req.params;
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: 'user not found' });
  res.status(200).json(user);
});

/**
 * 3) Update a User
 * PUT /users/:id
 * Body: { name, email }
 * 200 -> { id, name, email }
 * 400 if missing fields
 * 404 if not found
 */
app.put('/users/:id', (req, res) => {
  const { id } = req.params;
  const { name, email } = req.body || {};

  if (isMissing(name) || isMissing(email)) {
    return res.status(400).json({ error: 'name and email are required' });
  }

  const idx = findIndexById(id);
  if (idx === -1) return res.status(404).json({ error: 'user not found' });

  users[idx] = { id, name: String(name), email: String(email) };
  res.status(200).json(users[idx]);
});

/**
 * 4) Delete a User
 * DELETE /users/:id
 * 204 on success (no body)
 * 404 if not found
 */
app.delete('/users/:id', (req, res) => {
  const { id } = req.params;
  const idx = findIndexById(id);
  if (idx === -1) return res.status(404).json({ error: 'user not found' });

  users.splice(idx, 1);
  res.status(204).send();
});

// Export for Jest/Supertest
module.exports = app;

// Start server only when run directly (not during tests)
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
  });
}

