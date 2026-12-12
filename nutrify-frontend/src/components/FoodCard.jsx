import React from "react";
import { Flame, Plus } from "lucide-react";

export default function FoodCard({ food, onAdd }) {
  const image = food.image || "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700";
  return (
    <article className="food-card">
      <div className="food-image-wrap"><img src={image} alt={food.name} onError={(e) => { e.currentTarget.src = "https://images.unsplash.com/photo-1540420773420-3366772f4999?w=700"; }} /><span className="food-category">{food.category || "Food"}</span></div>
      <div className="food-card-body"><div className="food-title-row"><h3>{food.name}</h3><span className="calorie-tag"><Flame size={14} /> {food.calories ?? "—"}</span></div><p>{food.servingSize || 100} {food.servingUnit || "g"} serving</p><div className="macro-line"><span>Protein <b>{food.protein ?? 0}g</b></span><span>Carbs <b>{food.carbs ?? food.carbohydrates ?? 0}g</b></span><span>Fat <b>{food.fats ?? 0}g</b></span></div><button className="add-food-button" onClick={() => onAdd(food)}><Plus size={16} /> Add to today's track</button></div>
    </article>
  );
}