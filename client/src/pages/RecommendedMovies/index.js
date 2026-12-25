import React, {useState, useEffect} from "react";
import { useSelector } from "react-redux";
import "../styles/style.css";

export const RecommendedMovies = () => {
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState(false);
  const {currentUser, token} = useSelector(s => s.auth);
  useEffect(() => {
    let active = true;
    fetch("/user/recommended/" + currentUser._id, {headers: {token}})
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(data => { if (active) setMovies(data.recommendedMovies); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [currentUser._id, token]);

  return <main style={{padding: 24, textAlign: "center", color: "white"}}>
    <h1>Recommended movies</h1>
    {error ? <p>Could not load recommendations.</p> : movies.length === 0 ?
      <p>No recommendations yet. Try rating some movies.</p> :
      movies.map(movie => <article style={{display: "inline-block", width: 220, margin: 12}} key={movie.imdbID}>
        {movie.Poster !== "N/A" && <img width="190" alt="" src={movie.Poster} onError={e => {e.target.hidden = true;}} />}
        <h3>{movie.Title}</h3>
      </article>)}
  </main>;
};
export default RecommendedMovies;
