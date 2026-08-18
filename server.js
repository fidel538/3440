const express = require('express');
const path = require('path');
const fs = require('fs');
const bodyParser = require('body-parser');
const cors = require('cors');
const { nanoid } = require('nanoid');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'orgs.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function writeData(data) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// API
app.get('/api/orgs', (req, res) => {
  const orgs = readData();
  res.json(orgs);
});

app.get('/api/orgs/:id', (req, res) => {
  const orgs = readData();
  const org = orgs.find(o => o.id === req.params.id);
  if (!org) return res.status(404).json({ error: 'Not found' });
  res.json(org);
});

app.post('/api/orgs', (req, res) => {
  const orgs = readData();
  const { name, description, founded, structure, processes } = req.body;
  const org = {
    id: nanoid(),
    name: name || 'Untitled Organization',
    description: description || '',
    founded: founded || '',
    structure: structure || [], // array of {role, person}
    processes: processes || [], // array of process descriptions
    created_at: new Date().toISOString()
  };
  orgs.push(org);
  writeData(orgs);
  res.status(201).json(org);
});

app.put('/api/orgs/:id', (req, res) => {
  const orgs = readData();
  const idx = orgs.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const updated = Object.assign(orgs[idx], req.body);
  orgs[idx] = updated;
  writeData(orgs);
  res.json(updated);
});

app.delete('/api/orgs/:id', (req, res) => {
  let orgs = readData();
  const idx = orgs.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  const removed = orgs.splice(idx, 1)[0];
  writeData(orgs);
  res.json(removed);
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
