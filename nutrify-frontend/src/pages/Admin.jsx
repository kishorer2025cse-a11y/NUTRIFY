import React, { useEffect, useState } from "react";
import { ImagePlus, KeyRound, Pencil, PlusCircle, Trash2, X } from "lucide-react";
import { foodAPI, userAPI, getErrorMessage } from "../services/api";
import { useAuth } from "../context/AuthContext";

const initial = {
  name: "",
  category: "Indian Dishes",
  image: "",
  servingSize: 100,
  servingUnit: "g",
  calories: "",
  protein: "",
  carbohydrates: "",
  fats: "",
  fiber: "",
  sugar: "",
  saturatedFat: "",
  cholesterol: "",
  sodium: "",
  potassium: "",
  vitaminC: "",
  calcium: "",
  iron: "",
  foodType: "vegetarian"
};

const nutrientFields = [
  { key: "calories", label: "Calories (kcal)" },
  { key: "protein", label: "Protein (g)" },
  { key: "carbohydrates", label: "Carbohydrates (g)" },
  { key: "fats", label: "Fats (g)" },
  { key: "fiber", label: "Fiber (g)" },
  { key: "sugar", label: "Sugar (g)" },
  { key: "saturatedFat", label: "Saturated Fat (g)" },
  { key: "cholesterol", label: "Cholesterol (mg)" },
  { key: "sodium", label: "Sodium (mg)" },
  { key: "potassium", label: "Potassium (mg)" },
  { key: "vitaminC", label: "Vitamin C (mg)" },
  { key: "calcium", label: "Calcium (mg)" },
  { key: "iron", label: "Iron (mg)" }
];

export default function Admin() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState(initial);
  const [editingId, setEditingId] = useState(null);
  const [foods, setFoods] = useState([]);
  const [loadingFoods, setLoadingFoods] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [pwdForm, setPwdForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [pwdMessage, setPwdMessage] = useState("");
  const [pwdError, setPwdError] = useState("");
  const [pwdSaving, setPwdSaving] = useState(false);

  async function loadFoods() {
    setLoadingFoods(true);
    try {
      const res = await foodAPI.getAll();
      const data = res.data.foods || res.data.data || res.data;
      setFoods(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingFoods(false);
    }
  }

  useEffect(() => {
    loadFoods();
  }, []);

  function change(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function startEdit(food) {
    setEditingId(food._id);
    setMessage("");
    setError("");
    setForm({
      name: food.name || "",
      category: food.category || "Indian Dishes",
      image: food.image || "",
      servingSize: food.servingSize ?? 100,
      servingUnit: food.servingUnit || "g",
      calories: food.calories ?? "",
      protein: food.protein ?? "",
      carbohydrates: food.carbs ?? food.carbohydrates ?? "",
      fats: food.fats ?? "",
      fiber: food.fiber ?? "",
      sugar: food.sugar ?? "",
      saturatedFat: food.saturatedFat ?? "",
      cholesterol: food.cholesterol ?? "",
      sodium: food.sodium ?? "",
      potassium: food.potassium ?? "",
      vitaminC: food.vitaminC ?? "",
      calcium: food.calcium ?? "",
      iron: food.iron ?? "",
      foodType: food.foodType || "vegetarian"
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(initial);
  }

  async function submit(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    const payload = {
      name: form.name.trim(),
      category: form.category,
      image: form.image.trim(),
      servingSize: Number(form.servingSize),
      servingUnit: form.servingUnit.trim() || "g",
      calories: Number(form.calories),
      protein: Number(form.protein),
      carbs: Number(form.carbohydrates),
      fats: Number(form.fats),
      fiber: Number(form.fiber),
      sugar: Number(form.sugar),
      saturatedFat: Number(form.saturatedFat),
      cholesterol: Number(form.cholesterol),
      sodium: Number(form.sodium),
      potassium: Number(form.potassium),
      vitaminC: Number(form.vitaminC),
      calcium: Number(form.calcium),
      iron: Number(form.iron),
      foodType: form.foodType
    };

    try {
      if (editingId) {
        await foodAPI.update(editingId, payload);
        setMessage("Food item updated successfully.");
        setEditingId(null);
      } else {
        await foodAPI.add(payload);
        setMessage("Food item added successfully.");
      }
      setForm(initial);
      await loadFoods();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(food) {
    if (!window.confirm(`Delete "${food.name}" from the food library?`)) return;
    setMessage("");
    setError("");
    try {
      await foodAPI.remove(food._id);
      if (editingId === food._id) cancelEdit();
      setMessage(`"${food.name}" deleted successfully.`);
      await loadFoods();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }

  async function submitPasswordChange(e) {
    e.preventDefault();
    setPwdMessage("");
    setPwdError("");
    if (pwdForm.newPassword.length < 8) {
      setPwdError("New password must be at least 8 characters.");
      return;
    }
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      setPwdError("New password and confirmation do not match.");
      return;
    }
    setPwdSaving(true);
    try {
      const res = await userAPI.changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword
      });
      setPwdMessage(res.data?.message || "Password updated successfully.");
      setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      updateUser({ mustChangePassword: false });
    } catch (err) {
      setPwdError(getErrorMessage(err));
    } finally {
      setPwdSaving(false);
    }
  }

  return (
    <div>
      <div className="page-intro">
        <span className="eyebrow">MANAGE YOUR FOOD LIBRARY</span>
        <h1>Admin studio<span className="title-dot">.</span></h1>
        <p>Add, edit, and manage nutritious choices in the Nutrify collection.</p>
      </div>

      {user?.mustChangePassword && (
        <div className="admin-notice">
          <strong>Security reminder:</strong> You are using the initial administrator password. Please update your password below.
        </div>
      )}

      <form className="admin-form" onSubmit={submit}>
        <div className="form-section-title">
          <span className="admin-icon"><ImagePlus /></span>
          <div>
            <h2>{editingId ? "Edit food item" : "Add a food item"}</h2>
            <p>{editingId ? "Update the food details and nutrition values." : "Enter the food details and nutrition values."}</p>
          </div>
        </div>

        <div className="admin-grid">
          <div className="field-wide">
            <label>Food name</label>
            <input name="name" value={form.name} onChange={change} placeholder="e.g. Vegetable paniyaram" required minLength="3" />
          </div>
          <div>
            <label>Category</label>
            <select name="category" value={form.category} onChange={change}>
              <option>Indian Dishes</option>
              <option>Fruits</option>
              <option>Grains</option>
            </select>
          </div>
          <div>
            <label>Food type</label>
            <select name="foodType" value={form.foodType} onChange={change}>
              <option value="vegetarian">Vegetarian</option>
              <option value="non-vegetarian">Non-Vegetarian</option>
            </select>
          </div>
          <div className="field-wide">
            <label>Image URL</label>
            <input name="image" value={form.image} onChange={change} placeholder="https://..." required />
          </div>
          <div>
            <label>Serving size</label>
            <input name="servingSize" type="number" min="0.1" step="0.1" value={form.servingSize} onChange={change} required />
          </div>
          <div>
            <label>Serving unit</label>
            <input name="servingUnit" value={form.servingUnit} onChange={change} required />
          </div>
          {nutrientFields.map((field) => (
            <div key={field.key}>
              <label>{field.label}</label>
              <input
                name={field.key}
                type="number"
                min="0"
                step="0.1"
                value={form[field.key]}
                onChange={change}
                required
              />
            </div>
          ))}
        </div>

        {error && <p className="error-text">{error}</p>}
        {message && <p className="success-text">{message}</p>}

        <div className="admin-actions">
          <button className="primary-button" disabled={saving}>
            <PlusCircle size={17} /> {saving ? "Saving..." : (editingId ? "Save changes" : "Add food item")}
          </button>
          {editingId && (
            <button type="button" className="secondary-button" onClick={cancelEdit}>
              <X size={16} /> Cancel edit
            </button>
          )}
        </div>
      </form>

      <section className="admin-section">
        <div className="form-section-title">
          <span className="admin-icon"><Pencil /></span>
          <div>
            <h2>Manage existing foods ({foods.length})</h2>
            <p>Edit nutrition details or remove items from the database.</p>
          </div>
        </div>

        {loadingFoods ? (
          <p className="muted-note">Loading food library...</p>
        ) : foods.length ? (
          <div className="admin-food-list">
            {foods.map((food) => (
              <div className="admin-food-row" key={food._id}>
                <div className="admin-food-info">
                  <b>{food.name}</b>
                  <span>
                    {food.category} · {food.calories} kcal · P {food.protein}g / C {food.carbs ?? food.carbohydrates ?? 0}g / F {food.fats}g
                  </span>
                </div>
                <div className="admin-row-buttons">
                  <button type="button" className="icon-button edit" onClick={() => startEdit(food)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button type="button" className="icon-button delete" onClick={() => handleDelete(food)}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="muted-note">No foods in the library yet. Add your first food item above.</p>
        )}
      </section>

      <section className="admin-section">
        <div className="form-section-title">
          <span className="admin-icon"><KeyRound /></span>
          <div>
            <h2>Admin password &amp; security</h2>
            <p>Change your administrator password after signing in.</p>
          </div>
        </div>

        <form onSubmit={submitPasswordChange}>
          <div className="admin-grid">
            <div className="field-wide">
              <label>Current password</label>
              <input
                type="password"
                value={pwdForm.currentPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                placeholder="Enter current password"
                required
              />
            </div>
            <div>
              <label>New password</label>
              <input
                type="password"
                minLength="8"
                value={pwdForm.newPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                placeholder="At least 8 characters"
                required
              />
            </div>
            <div>
              <label>Confirm new password</label>
              <input
                type="password"
                minLength="8"
                value={pwdForm.confirmPassword}
                onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                placeholder="Repeat new password"
                required
              />
            </div>
          </div>
          {pwdError && <p className="error-text">{pwdError}</p>}
          {pwdMessage && <p className="success-text">{pwdMessage}</p>}
          <button className="primary-button" disabled={pwdSaving}>
            <KeyRound size={16} /> {pwdSaving ? "Updating..." : "Update password"}
          </button>
        </form>
      </section>
    </div>
  );
}
