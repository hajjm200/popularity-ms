const express = require('express');
const fs = require('fs');
const cors = require('cors');

const PORT = 4003;
const app = express();
app.use(cors());

// Load favorites.json
function loadFavorites() {
  try {
    return JSON.parse(fs.readFileSync('./favorites.json', 'utf8'));
  } catch {
    return [];
  }
}

// Load clubs.json
function loadClubs() {
  return JSON.parse(fs.readFileSync('./clubs.json', 'utf8'));
}

// GET /popularity → return all clubs sorted by how many favorites they have
app.get('/popularity', (req, res) => {
  const clubs = loadClubs();
  const favorites = loadFavorites();

  // Count favorites
  const counts = {};
  favorites.forEach(fav => {
    counts[fav.clubId] = (counts[fav.clubId] || 0) + 1;
  });

  // Build results
  const results = clubs.map(club => ({
    clubId: club.id,
    name: club.name,
    favorites: counts[club.id] || 0
  }));

  // Sort highest → lowest
  results.sort((a, b) => b.favorites - a.favorites);

  res.json(results);
});

// GET /popularity/:clubId → return stats for a single club
app.get('/popularity/:clubId', (req, res) => {
  const clubId = req.params.clubId;
  const favorites = loadFavorites();

  const count = favorites.filter(f => f.clubId === clubId).length;

  res.json({
    clubId,
    favorites: count
  });
});

app.listen(PORT, () => {
  console.log(`Popularity Stats Microservice running on port ${PORT}`);
});
