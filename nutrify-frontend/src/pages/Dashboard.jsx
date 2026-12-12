import React, { useEffect, useState } from "react";
import { Apple, Flame, HeartPulse, Sparkles, ArrowUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { foodAPI, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FoodCard from "../components/FoodCard";

export default function Dashboard() {
  const { user } = useAuth(); const [foods, setFoods] = useState([]); const [error, setError] = useState("");
  useEffect(() => { foodAPI.getAll().then(res => { const data = res.data.foods || res.data.data || res.data; setFoods(Array.isArray(data) ? data.slice(0,3) : []); }).catch(err => setError(getErrorMessage(err))); }, []);
  return <div>
    <section className="welcome-banner"><div><span className="eyebrow light">YOUR DAILY CHECK-IN</span><h1>Hey {user?.name?.split(" ")[0] || "there"},<br/>let's eat <em>well.</em></h1><p>Good habits are built one delicious choice at a time.</p><Link className="banner-link" to="/foods">Explore foods <ArrowUpRight size={16}/></Link></div><div className="banner-illustration"><div className="plate">🥗</div><span className="float-fruit fruit-one">🍊</span><span className="float-fruit fruit-two">🥑</span><span className="float-fruit fruit-three">🍓</span></div></section>
    <div className="section-heading"><div><span className="eyebrow">YOUR OVERVIEW</span><h2>A little snapshot</h2></div><span className="date-chip">{new Date().toLocaleDateString("en-IN",{weekday:"short",day:"numeric",month:"short"})}</span></div>
    <div className="stats-grid"><div className="stat-card peach"><span className="stat-icon"><Flame/></span><span className="stat-label">Calories tracked</span><strong>— <small>kcal</small></strong><p>Start by adding a meal</p></div><div className="stat-card lilac"><span className="stat-icon"><HeartPulse/></span><span className="stat-label">Protein</span><strong>— <small>g</small></strong><p>Your daily protein intake</p></div><div className="stat-card mint"><span className="stat-icon"><Apple/></span><span className="stat-label">Foods explored</span><strong>{foods.length || "—"}</strong><p>Featured foods loaded</p></div></div>
    <div className="section-heading foods-heading"><div><span className="eyebrow">FRESH IN THE PANTRY</span><h2>Explore something good</h2></div><Link className="text-link" to="/foods">View all <ArrowUpRight size={16}/></Link></div>
    {error && <p className="error-text">{error} — check that your backend is running.</p>}
    {foods.length ? <div className="food-grid">{foods.map(food => <FoodCard key={food._id || food.name} food={food} onAdd={() => alert("Open Explore foods to add a food to your track.")}/>)}</div> : <div className="empty-state"><Sparkles size={25}/><h3>Your food discoveries start here</h3><p>Once your backend is connected, your food collection will appear here.</p><Link to="/foods" className="text-link">Browse foods <ArrowUpRight size={16}/></Link></div>}
  </div>;
}