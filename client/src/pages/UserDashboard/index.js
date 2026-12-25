import React, { useState, useEffect } from "react";
import "../styles/style.css";
import { Header } from "semantic-ui-react";
import { useSelector } from "react-redux";
import RadarChart from "react-svg-radar-chart";
import { Link } from "react-router-dom";

export const UserDashboard = () => {
  const token = useSelector(s => s.auth.token);
  const [stats, setStats] = useState({});
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/movies/stats", {headers: {token}}).then(res => {
      if (!res.ok) throw new Error();
      return res.json();
    }).then(data => { if (active) setStats(data); })
      .catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [token]);

  const names = Object.keys(stats);
  const captions = names.reduce((out, name) => ({...out, [name]: name}), {});
  return <main style={{maxWidth: 650, margin: "auto", textAlign: "center", padding: "3em 1em", color: "white"}}>
    <Header as="h1" inverted>Your ratings</Header>
    <Link className="ui button" to="/recommended">Recommended movies</Link>
    {error ? <p>Could not load your ratings.</p> : !names.length ? <p>Rate a movie to see your favorite genres.</p> :
      <>
        {names.length >= 3 && <RadarChart captions={captions} data={[{data: stats, meta: {color: "white"}}]} size={450} />}
        {names.map(n => <p key={n}>{n} · {Math.round(stats[n] * 100)}%</p>)}
      </>}
  </main>;
};

export default UserDashboard;
