


function selectMood(mood) {
  const grid = document.getElementById("playlistGrid");
grid.innerHTML = "<p>Loading recommendations...</p>";

  loadPlaylists(mood);
}

/* ==================================================
   Fetch music from iTunes API based on mood
================================================== */
function loadPlaylists(mood) {

  const grid = document.getElementById("playlistGrid");
  if (!grid) return; // stop if grid doesn't exist

  grid.innerHTML = "<p>Loading...</p>";

  /* 
    Different search terms per mood
    This avoids only getting songs named "Happy"
  */
  const moodMap = {
    Happy: ["feel good", "pop", "upbeat"],
    Chill: ["lofi", "chill", "ambient"],
    Sad: ["acoustic", "sad songs", "piano"],
    Energetic: ["workout", "dance", "electronic"]
  };

  // Pick a random search term each time for variation
  const terms = moodMap[mood];
  const randomTerm = terms[Math.floor(Math.random() * terms.length)];

  // Random offset so results aren't always ranked the same
  const offset = Math.floor(Math.random() * 20);

  fetch(`https://itunes.apple.com/search?term=${randomTerm}&media=music&limit=6&offset=${offset}`)
    .then(res => res.json())
    .then(data => {
      grid.innerHTML = "";

      data.results.forEach(item => {
        const card = document.createElement("div");
        card.className = "playlist-card";

        card.innerHTML = `
          <img src="${item.artworkUrl100}" alt="Album art">
          <h3>${item.trackName || item.collectionName}</h3>
          <p>${item.artistName}</p>
        `;

        grid.appendChild(card);
      });
    })
    .catch(() => {
      grid.innerHTML = "<p>Failed to load music.</p>";
    });
}


/*************************************
 * ARTIST PAGE LOGIC
 *************************************/

/* 
  Called when a genre button is clicked
  Example: onclick="loadArtists('pop')"
*/
function loadArtists(genre) {

  // Where artist cards will be displayed
  const grid = document.getElementById("artistGrid");

  // Stop if this page doesn't have the grid
  if (!grid) return;

  // Show loading text immediately
  grid.innerHTML = "<p>Loading artists...</p>";

  /*
    Multiple search terms per genre
    Helps avoid repetitive results
  */
  const genreTerms = {
    pop: ["pop", "dance pop", "pop hits"],
    indie: ["indie", "indie rock", "indie pop"],
    hiphop: ["hip hop", "rap", "trap"],
    chill: ["chill", "lofi", "ambient"]
  };

  // Safety check in case a bad genre is passed
  if (!genreTerms[genre]) {
    grid.innerHTML = "<p>No artists found.</p>";
    return;
  }

  // Pick one random term per click
  const terms = genreTerms[genre];
  const randomTerm = terms[Math.floor(Math.random() * terms.length)];

  // Random offset prevents ranked results every time
  const offset = Math.floor(Math.random() * 20);

  // Fetch live data from iTunes API
  fetch(
    `https://itunes.apple.com/search?term=${encodeURIComponent(randomTerm)}&media=music&entity=song&limit=30&offset=${offset}`
  )
    .then(res => res.json())
    .then(data => {

      // Clear loading message
      grid.innerHTML = "";

      if (!data.results || data.results.length === 0) {
        grid.innerHTML = "<p>No artists found.</p>";
        return;
      }

      // Shuffle results so order changes every click
      const shuffled = data.results.sort(() => Math.random() - 0.5);

      // Track unique artists
      const usedArtists = new Set();
      let shown = 0;

      shuffled.forEach(item => {
        // Stop once we have enough artists
        if (shown >= 8) return;

        // Skip duplicates
        if (!item.artistName || usedArtists.has(item.artistName)) return;

        usedArtists.add(item.artistName);
        shown++;

        // Create artist card
        const card = document.createElement("div");
        card.className = "artist-card";

        // Fallback image if artwork is missing
        const image =
          item.artworkUrl100 ||
          "https://via.placeholder.com/200?text=Artist";

        card.innerHTML = `
          <img src="${image}" alt="${item.artistName}">
          <h3>${item.artistName}</h3>
        `;

        grid.appendChild(card);
      });
    })

    // Error handling
    .catch(() => {
      grid.innerHTML = "<p>Failed to load artists.</p>";
    });
}











