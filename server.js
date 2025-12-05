const express = require('express');
const cors = require('cors');
const dns = require('dns');
const { URL } = require('url');

const app = express();
app.use(cors({ optionsSuccessStatus: 200 }));
app.use(express.urlencoded({ extended: false })); // para form-encoded
app.use(express.json()); // por si envías JSON

// almacenamiento simple en memoria
const store = [];
let nextId = 1;

app.get('/', (req, res) => {
  res.send('URL Shortener Microservice');
});

// POST /api/shorturl → valida y guarda
app.post('/api/shorturl', (req, res) => {
  const input = req.body.url;

  // Validación sintáctica y protocolo http/https
  let urlObj;
  try {
    urlObj = new URL(input);
  } catch {
    return res.json({ error: 'invalid url' });
  }
  if (urlObj.protocol !== 'http:' && urlObj.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  // Validación DNS del host
  dns.lookup(urlObj.hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    // Si ya existe, reutiliza ID
    const existing = store.find(u => u.original_url === input);
    if (existing) {
      return res.json({ original_url: existing.original_url, short_url: existing.short_url });
    }

    const id = nextId++;
    store.push({ original_url: input, short_url: id });
    res.json({ original_url: input, short_url: id });
  });
});

// GET /api/shorturl/:id → redirige
app.get('/api/shorturl/:id', (req, res) => {
  const id = Number(req.params.id);
  const entry = store.find(u => u.short_url === id);
  if (!entry) return res.json({ error: 'No short URL found' });
  res.redirect(entry.original_url);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Listening on http://localhost:${PORT}`);
});
