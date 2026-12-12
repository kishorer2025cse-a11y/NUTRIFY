import React, { useEffect, useState } from "react";
import { Search, Leaf } from "lucide-react";
import FoodCard from "../components/FoodCard";
import { foodAPI, trackAPI, getErrorMessage, getLocalDate } from "../services/api";

export default function Foods() {
  const [foods, setFoods] = useState([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    try {
      const res = await foodAPI.getAll();
      const data = res.data.foods || res.data.data || res.data;
      setFoods(Array.isArray(data) ? data : []);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function search(e) {
    e.preventDefault();
    setMessage("");
    if (!query.trim()) {
      load();
      return;
    }
    try {
      const res = await foodAPI.search(query.trim());
      const data = res.data.foods || res.data.data || res.data;
      setFoods(Array.isArray(data) ? data : (data ? [data] : []));
      setError("");
    } catch (err) {
      if (err.response?.status === 404) {
        setFoods([]);
        setError("");
      } else {
        setError(getErrorMessage(err));
      }
    }
  }

  async function addFood(food) {
    try {
      await trackAPI.add({
        foodId: food._id,
        quantity: food.servingSize || 100,
        date: getLocalDate()
      });
      setMessage(`${food.name} sent to your food track.`);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  return (
    <div>
      <div className="page-intro">
        <span className="eyebrow">DISCOVER &amp; NOURISH</span>
        <h1>Food explorer<span className="title-dot">.</span></h1>
        <p>Find your favourites and learn what's on your plate.</p>
      </div>
      <form className="search-bar" onSubmit={search}>
        <Search size={19} />
        <input
          placeholder="Search for a food..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button>Search</button>
      </form>
      {message && <p className="success-text"><Leaf size={16} />{message}</p>}
      {error && <p className="error-text">{error}</p>}
      {foods.length ? (
        <div className="food-grid">
          {foods.map((food) => (
            <FoodCard key={food._id || food.name} food={food} onAdd={addFood} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <span className="empty-emoji">🥑</span>
          <h3>No foods to show yet</h3>
          <p>{query.trim() ? `No matches found for "${query.trim()}".` : "Check your API connection or ask an admin to add foods."}</p>
        </div>
      )}
    </div>
  );
}
