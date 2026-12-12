import React, { useEffect, useState } from "react";
import { Apple, Flame, HeartPulse, Sparkles, ArrowUpRight, Leaf } from "lucide-react";
import { Link } from "react-router-dom";
import { foodAPI, trackAPI, getErrorMessage, getLocalDate } from "../services/api";
import { useAuth } from "../context/AuthContext";
import FoodCard from "../components/FoodCard";

export default function Dashboard() {
  const { user } = useAuth();
  const [foods, setFoods] = useState([]);
  const [tracks, setTracks] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadDashboard() {
    try {
      const [foodsRes, tracksRes] = await Promise.all([
        foodAPI.getAll(),
        user?._id ? trackAPI.getByDate(user._id, getLocalDate()) : Promise.resolve({ data: [] })
      ]);
      const foodData = foodsRes.data.foods || foodsRes.data.data || foodsRes.data;
      const trackData = tracksRes.data.tracks || tracksRes.data.data || tracksRes.data;
      setFoods(Array.isArray(foodData) ? foodData : []);
      setTracks(Array.isArray(trackData) ? trackData : []);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    loadDashboard();
  }, [user?._id]);

  async function addFood(food) {
    try {
      setMessage("");
      await trackAPI.add({
        foodId: food._id,
        quantity: food.servingSize || 100,
        date: getLocalDate()
      });
      setMessage(`${food.name} added to today's track.`);
      if (user?._id) {
        const res = await trackAPI.getByDate(user._id, getLocalDate());
        const trackData = res.data.tracks || res.data.data || res.data;
        setTracks(Array.isArray(trackData) ? trackData : []);
      }
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  const totalCalories = tracks.reduce((sum, item) => {
    const food = item.foodId || item.food || {};
    const serving = Number(food.servingSize || 100);
    return sum + (Number(food.calories || item.calories || 0) * Number(item.quantity || serving)) / serving;
  }, 0);

  const totalProtein = tracks.reduce((sum, item) => {
    const food = item.foodId || item.food || {};
    const serving = Number(food.servingSize || 100);
    return sum + (Number(food.protein || 0) * Number(item.quantity || serving)) / serving;
  }, 0);

  const featuredFoods = foods.slice(0, 3);

  return (
    <div>
      <section className="welcome-banner">
        <div>
          <span className="eyebrow light">YOUR DAILY CHECK-IN</span>
          <h1>Hey {user?.name?.split(" ")[0] || "there"},<br />let's eat <em>well.</em></h1>
          <p>Good habits are built one delicious choice at a time.</p>
          <Link className="banner-link" to="/foods">Explore foods <ArrowUpRight size={16} /></Link>
        </div>
        <div className="banner-illustration">
          <div className="plate">🥗</div>
          <span className="float-fruit fruit-one">🍊</span>
          <span className="float-fruit fruit-two">🥑</span>
          <span className="float-fruit fruit-three">🍓</span>
        </div>
      </section>

      <div className="section-heading">
        <div>
          <span className="eyebrow">YOUR OVERVIEW</span>
          <h2>A little snapshot</h2>
        </div>
        <span className="date-chip">
          {new Date().toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
        </span>
      </div>

      <div className="stats-grid">
        <div className="stat-card peach">
          <span className="stat-icon"><Flame /></span>
          <span className="stat-label">Calories tracked</span>
          <strong>{tracks.length ? Math.round(totalCalories) : 0} <small>kcal</small></strong>
          <p>{tracks.length ? `${tracks.length} meal${tracks.length === 1 ? "" : "s"} logged today` : "Start by adding a meal"}</p>
        </div>
        <div className="stat-card lilac">
          <span className="stat-icon"><HeartPulse /></span>
          <span className="stat-label">Protein</span>
          <strong>{tracks.length ? totalProtein.toFixed(1) : 0} <small>g</small></strong>
          <p>Your daily protein intake</p>
        </div>
        <div className="stat-card mint">
          <span className="stat-icon"><Apple /></span>
          <span className="stat-label">Foods available</span>
          <strong>{foods.length || 0}</strong>
          <p>Foods in the Nutrify library</p>
        </div>
      </div>

      <div className="section-heading foods-heading">
        <div>
          <span className="eyebrow">FRESH IN THE PANTRY</span>
          <h2>Explore something good</h2>
        </div>
        <Link className="text-link" to="/foods">View all <ArrowUpRight size={16} /></Link>
      </div>

      {message && <p className="success-text"><Leaf size={16} />{message}</p>}
      {error && <p className="error-text">{error} — check that your backend is running.</p>}

      {featuredFoods.length ? (
        <div className="food-grid">
          {featuredFoods.map((food) => (
            <FoodCard key={food._id || food.name} food={food} onAdd={addFood} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <Sparkles size={25} />
          <h3>Your food discoveries start here</h3>
          <p>Once foods are added to the database, your food collection will appear here.</p>
          <Link to="/foods" className="text-link">Browse foods <ArrowUpRight size={16} /></Link>
        </div>
      )}
    </div>
  );
}
