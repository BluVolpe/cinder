import React, { useState } from "react";
import { useSelector } from "react-redux";
import { Button, Header, Message } from "semantic-ui-react";
import "../styles/style.css";

const genres = ["Action", "Adventure", "Animation", "Comedy", "Drama", "Family", "Fantasy",
  "Horror", "Musical", "Mystery", "Romance", "Thriller", "Sci-Fi", "Crime", "War", "Biography",
  "Music", "Sport", "History", "Western"];

export const PageOne = () => {
  const {currentUser, token} = useSelector(s => s.auth);
  const [queue, setQueue] = useState([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const headers = { token, "Content-Type": "application/json" };
  const movie = queue[0];

  async function discover(event) {
    event.preventDefault();
    const params = new URLSearchParams(new FormData(event.currentTarget));
    setBusy(true);
    setMessage("");
    try {
      const results = await Promise.all([
        fetch("/movies/filter?" + params),
        fetch("/user/movies/" + currentUser._id, {headers})
      ]);
      if (!results.every(r => r.ok)) throw new Error();
      const [catalog, history] = await Promise.all(results.map(r => r.json()));
      const seen = new Set(history.movies.map(m => m.imbdId));
      const found = catalog.movies.filter(m => !seen.has(m.imdbID));
      setQueue(found);
      if (!found.length) setMessage("No more movies in this selection. Try another genre.");
    } catch (_) {
      setMessage("Could not load your movies. Please sign in again.");
    } finally { setBusy(false); }
  }

  async function advance(ratingOption) {
    setBusy(true);
    setMessage("");
    try {
      if (ratingOption) {
        const result = await fetch("/movies", {
          method: "POST", headers, body: JSON.stringify({id: movie.imdbID, ratingOption})
        });
        if (!result.ok) throw new Error();
      }
      setQueue(queue.slice(1));
    } catch (_) {
      setMessage("Your rating could not be saved. Please try again.");
    } finally { setBusy(false); }
  }

  return <main style={{maxWidth: 740, margin: "auto", padding: "3em 1em", textAlign: "center", color: "white"}}>
    <Header inverted as="h1">Movie Discovery</Header>
    {message && <Message>{message}</Message>}
    {!movie ? <form onSubmit={discover}>
      <p>Choose genres or leave all unchecked for every movie.</p>
      <div style={{display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 16, margin: "2rem 0", textAlign: "left"}}>
        {genres.map(g => <label key={g}><input type="checkbox" name={g.toLowerCase()} /> {g}</label>)}
      </div>
      <Button loading={busy} disabled={busy}>Search Movies</Button>
    </form> : <>
      <h2>{movie.Title} ({movie.Year})</h2>
      {movie.Poster !== "N/A" && <img key={movie.imdbID} alt="" src={movie.Poster}
        style={{height: "40vh"}} onError={e => {e.target.hidden = true;}} />}
      <p>{movie.Plot}</p>
      {["Good", "Okay", "Bad"].map(r => <Button key={r} disabled={busy} onClick={() => advance(r)}>{r}</Button>)}
      <Button disabled={busy} onClick={() => advance(null)}>Haven't seen it</Button>
      <p><Button style={{marginTop: 20}} disabled={busy} onClick={() => setQueue([])}>Change genres</Button></p>
    </>}
  </main>;
};

export default PageOne;
