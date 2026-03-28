import { useEffect, useState } from "react";
import "./App.css";

const TMDB_BEARER_TOKEN = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJkNjYyYTExNGVhM2Y2ZTlmYTdiZmI5ZjZjZjFjZmI1NyIsIm5iZiI6MTc3Mjg1MTI5Ni4yNDQsInN1YiI6IjY5YWI5MDYwYjI5NmFlMDkwMDQzZWY3ZCIsInNjb3BlcyI6WyJhcGlfcmVhZCJdLCJ2ZXJzaW9uIjoxfQ.mKFUD4-SnAxxVgYsbtHmdleierxxN6yAYhbagPb5Fkc";
const TMDB_BASE_URL = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE_URL = "https://image.tmdb.org/t/p/w500";

function formatDate(dateString) {
  return dateString && dateString.trim() ? dateString : "N/A";
}

function formatRating(ratingValue) {
  if (typeof ratingValue !== "number") return "N/A";
  const rounded = Math.round(ratingValue * 1000) / 1000;
  return String(rounded);
}

function App() {
  const [movies, setMovies] = useState([]);
  const [statusMessage, setStatusMessage] = useState("Loading movies...");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  function buildUrl(page) {
    const endpoint = searchTerm ? "/search/movie" : "/discover/movie";
    const url = new URL(`${TMDB_BASE_URL}${endpoint}`);

    url.searchParams.set("page", page);
    url.searchParams.set("include_adult", "false");
    url.searchParams.set("language", "en-US");

    if (searchTerm) {
      url.searchParams.set("query", searchTerm);
    }

    if (sortBy) {
      url.searchParams.set("sort_by", sortBy);
    } else if (!searchTerm) {
      url.searchParams.set("sort_by", "popularity.desc");
    }

    return url.toString();
  }

  async function fetchMovies(page = 1) {
    setStatusMessage("Loading movies...");

    try {
      const response = await fetch(buildUrl(page), {
        method: "GET",
        headers: {
          accept: "application/json",
          Authorization: `Bearer ${TMDB_BEARER_TOKEN}`,
        },
      });

      if (!response.ok) {
        throw new Error(`TMDB request failed with status ${response.status}`);
      }

      const data = await response.json();
      const results = Array.isArray(data.results) ? data.results : [];

      setMovies(results);
      setCurrentPage(data.page || 1);
      setTotalPages(data.total_pages || 1);

      if (results.length === 0) {
        setStatusMessage("No movies found.");
      } else {
        setStatusMessage("");
      }
    } catch (error) {
      console.error(error);
      setMovies([]);
      setStatusMessage("Unable to load movies. Check your TMDB token and try again.");
      setCurrentPage(1);
      setTotalPages(1);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMovies(1);
    }, 350);

    return () => clearTimeout(timer);
  }, [searchTerm, sortBy]);

  useEffect(() => {
    fetchMovies(1);
  }, []);

  return (
    <>
      <header className="hero">
        <h1>Movie Explorer</h1>
      </header>

      <main className="page-content">
        <section className="controls">
          <div className="controls-inner">
            <input
              type="text"
              placeholder="Search for a movie..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value.trimStart())}
            />

            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="">Sort By</option>
              <option value="release_date.asc">Release Date (Asc)</option>
              <option value="release_date.desc">Release Date (Desc)</option>
              <option value="vote_average.asc">Rating (Asc)</option>
              <option value="vote_average.desc">Rating (Desc)</option>
            </select>
          </div>
        </section>

        {statusMessage && <p className="status-message">{statusMessage}</p>}

        <section className="movie-grid">
          {movies.map((movie) => (
            <article key={movie.id} className="movie-card">
              <div className="poster-wrapper">
                {movie.poster_path ? (
                  <img
                    src={`${TMDB_IMAGE_BASE_URL}${movie.poster_path}`}
                    alt={`${movie.title} poster`}
                    className="movie-poster"
                  />
                ) : (
                  <div className="poster-fallback">No Image</div>
                )}
              </div>

              <div className="movie-info">
                <h2>{movie.title || "Untitled"}</h2>
                <p>Release Date: {formatDate(movie.release_date)}</p>
                <p>Rating: {formatRating(movie.vote_average)}</p>
              </div>
            </article>
          ))}
        </section>

        <section className="pagination">
          <button
            onClick={() => fetchMovies(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            Previous
          </button>

          <span>
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => fetchMovies(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            Next
          </button>
        </section>
      </main>
    </>
  );
}

export default App;