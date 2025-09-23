import React, { useState, useEffect } from "react";


function App() {
  const [activeTab, setActiveTab] = useState("dish");

  // Dish-based calculation
  const [dishName, setDishName] = useState("");
  const [ingredientsList, setIngredientsList] = useState([]); // [{name, quantity}]
  const [dishNutrition, setDishNutrition] = useState(null);   // { nutrition: {...}, servingSize: string|null }
  const [editableServingSize, setEditableServingSize] = useState(""); // For editing serving size

  // Ingredient-based calculation
  const [ingredientsInput, setIngredientsInput] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("");

  const [ingredientList, setIngredientList] = useState([]);
  const [ingredientSearchResults, setIngredientSearchResults] = useState(null);
  const [totalServingSize, setTotalServingSize] = useState(""); // For ingredient-based total

  // Autocomplete states for recipes
  const [recipeSuggestions, setRecipeSuggestions] = useState([]);
  const [showRecipeSuggestions, setShowRecipeSuggestions] = useState(false);

  // Autocomplete states for ingredients
  const [ingredientSuggestions, setIngredientSuggestions] = useState([]);
  const [showIngredientSuggestions, setShowIngredientSuggestions] = useState(false);

  // Shared
  const [error, setError] = useState("");

  // Unit conversion to grams
  const unitsConversion = {
    g: { label: "Grams (g)", factor: 1 },
    kg: { label: "Kilograms (kg)", factor: 1000 },
    mg: { label: "Milligrams (mg)", factor: 0.001 },
    lb: { label: "Pounds (lb)", factor: 453.592 },
    oz: { label: "Ounces (oz)", factor: 28.3495 },
    cup: { label: "Cups (cup)", factor: 240 },
    tbsp: { label: "Tablespoons (tbsp)", factor: 15 },
    tsp: { label: "Teaspoons (tsp)", factor: 5 }
  };


const nutrientKeyMap = {
  energy: "Energy",
  protein: "Protein",
  total_fat: "Total Fat",
  carbohydrate: "Carbohydrate",
  dietary_fiber: "Dietary Fiber",
  free_sugars: "Free Sugars",
  saturated_fatty_acids: "Saturated Fatty acids",
  monounsaturated_fatty_acids: "Monounsaturated Fatty acids",
  polyunsaturated_fatty_acids: "Polyunsaturated Fatty acids",
  trans_fatty_acids: "Trans Fatty acids",
  cholesterol: "Cholesterol",
  vitamin_a: "Vitamin A",
  vitamin_d: "Vitamin D",
  vitamin_k: "Vitamin K",
  tocopherol_equivalent_e: "Tocopherol equivalent (E)",
  thiamine_b1: "Thiamine (B1)",
  riboflavin_b2: "Riboflavin (B2)",
  niacin_b3: "Niacin (B3)",
  pantothenic_acid_b5: "Pantothenic acid (B5)",
  total_b6: "Total B6",
  biotin_b7: "Biotin (B7)",
  folates_b9: "Folates (B9)",
  ascorbic_acids_c: "Ascorbic acids (C)",
  calcium_ca: "Calcium (Ca)",
  iron_fe: "Iron (Fe)",
  magnesium_mg: "Magnesium (Mg)",
  phosphorus_p: "Phosphorus (P)",
  potassium_k: "Potassium (K)",
  sodium_na: "Sodium (Na)",
  zinc_zn: "Zinc (Zn)",
  copper_cu: "Copper (Cu)",
  manganese_mn: "Manganese (Mn)",
  selenium_se: "Selenium (Se)",
  molybdenum_mo: "Molybdenum (Mo)",
  carotenoids: "Carotenoids",
  cis_fatty_acids: "Cis Fatty acids",
  essential_fatty_acids: "Essential Fatty acids",
  unsaturated_fatty_acids: "Unsaturated Fatty acids",
  vitamin_b: "Vitamin B",
};

  // Nutrient units
  const nutrientUnits = {
    "Energy": "kcal",
    "Protein": "g",
    "Total Fat": "g",
    "Carbohydrate": "g",
    "Dietary Fiber": "g",
    "Free Sugars": "g",
    "Saturated Fatty acids": "g",
    "Monounsaturated Fatty acids": "g",
    "Polyunsaturated Fatty acids": "g",
    "Trans Fatty acids": "g",
    "Cholesterol": "g",
    "Vitamin A": "g",
    "Vitamin D": "g",
    "Vitamin K": "g",
    "Tocopherol equivalent (E)": "g",
    "Thiamine (B1)": "g",
    "Riboflavin (B2)": "g",
    "Niacin (B3)": "g",
    "Pantothenic acid (B5)": "g",
    "Total B6": "g",
    "Biotin (B7)": "g",
    "Folates (B9)": "g",
    "Ascorbic acids (C)": "g",
    "Calcium (Ca)": "g",
    "Iron (Fe)": "g",
    "Magnesium (Mg)": "g",
    "Phosphorus (P)": "g",
    "Potassium (K)": "g",
    "Sodium (Na)": "g",
    "Zinc (Zn)": "g",
    "Copper (Cu)": "g",
    "Manganese (Mn)": "g",
    "Selenium (Se)": "g",
    "Molybdenum (Mo)": "g",
    "Carotenoids": "g",
    "Cis Fatty acids": "g",
    "Essential Fatty acids": "g",
    "Unsaturated Fatty acids": "g",
    "Vitamin B": "g",
  };

  // Helper to calculate total weight from ingredients
  const calculateTotalWeight = (ingredients) => {
    return ingredients.reduce((total, ing) => {
      const grams = ing.quantity * (unitsConversion[ing.unit]?.factor || 1);
      return total + grams;
    }, 0);
  };

  // Helper to parse serving size and extract numeric value
  const parseServingSize = (servingStr) => {
    const str = String(servingStr || "").trim();
    const match = str.match(/([\d.]+)/);
    return match ? parseFloat(match[1]) : 100; // Default to 100g if can't parse
  };

  // Enhanced Nutrition Table with editable units
  function NutritionTable({ nutritionData, servingSize, onServingSizeChange, showServingSizeEditor = false }) {
    const [displayUnit, setDisplayUnit] = useState("g");
    const [editingServing, setEditingServing] = useState(false);
    const [tempServingSize, setTempServingSize] = useState(servingSize || "100g");

    const servingWeight = parseServingSize(servingSize);
    const displayWeight = displayUnit === "g" ? servingWeight : servingWeight / (unitsConversion[displayUnit]?.factor || 1);

    const convertNutritionValue = (value, nutrientName) => {
      if (value === -1 || value === 1 || value === null || value === undefined) return "N/A";
      if (value === 0) return "0.00";
      const baseValue = parseFloat(value) || 0;
      // Scale nutrition based on serving size (assuming base values are per 100g)
      const scaledValue = (baseValue * displayWeight) / 100;
      
      return scaledValue.toFixed(8);
    };

    const handleServingSizeSubmit = () => {
      if (onServingSizeChange) {
        onServingSizeChange(tempServingSize);
      }
      setEditingServing(false);
    };

    return (
      <div style={{ marginTop: "1rem" }}>
        {/* Serving Size Editor */}
        {showServingSizeEditor && (
          <div style={{ marginBottom: "1rem", padding: "1rem", border: "1px solid #ddd", borderRadius: "4px", backgroundColor: "#f9f9f9" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
              <strong>Serving Size:</strong>
              {editingServing ? (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <input
                    type="text"
                    value={tempServingSize}
                    onChange={(e) => setTempServingSize(e.target.value)}
                    style={{ width: "150px", padding: "4px" }}
                    placeholder="e.g., 150g or 1 cup"
                  />
                  <button onClick={handleServingSizeSubmit} style={{ padding: "4px 8px", fontSize: "12px" }}>Save</button>
                  <button onClick={() => setEditingServing(false)} style={{ padding: "4px 8px", fontSize: "12px" }}>Cancel</button>
                </div>
              ) : (
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span>{servingSize}</span>
                  <button onClick={() => setEditingServing(true)} style={{ padding: "2px 6px", fontSize: "11px"}}>Edit</button>
                </div>
              )}
            </div>
            
            <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
              <label>
                <strong>Display Unit:</strong>
                <select 
                  value={displayUnit} 
                  onChange={(e) => setDisplayUnit(e.target.value)}
                  style={{ marginLeft: "0.5rem" }}
                >
                  {Object.entries(unitsConversion).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </label>
              <span style={{ color: "#666", fontSize: "14px" }}>
                (Showing nutrition for {displayWeight.toFixed(1)} {unitsConversion[displayUnit]?.label})
              </span>
            </div>
          </div>
        )}

        {/* Nutrition Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ borderCollapse: "collapse", minWidth: "800px", width: "100%" }}>
            <thead>
              <tr>
                {Object.keys(nutritionData).map((apiKey) => {
                  const prettyName = nutrientKeyMap[apiKey] || apiKey;
                  return (
                    <th
                      key={apiKey}
                      style={{
                        border: "1px solid #ddd",
                        padding: "8px",
                        background: "#f4f4f4",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {prettyName}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              <tr>
                {Object.entries(nutritionData).map(([apiKey, value]) => {
                  const prettyName = nutrientKeyMap[apiKey] || apiKey;
                  const unit = nutrientUnits[prettyName] || "";
                  const convertedValue = convertNutritionValue(value, prettyName);
                  
                  return (
                    <td key={apiKey} style={{ border: "1px solid #ddd", padding: "8px" }}>
                      {convertedValue === "N/A" ? "N/A" : `${convertedValue} ${unit}`}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ---------------------------
  // API helpers (your hosted endpoints)
  // ---------------------------
  // Helper to parse "200 g" → { quantity: 200, unit: "g" }
function parseQuantity(qtyStr) {
  const str = String(qtyStr || "").trim();
  // Keep negative sign and digits, remove commas (optional)
  const sanitized = str.replace(/,/g, "");
  const match = sanitized.match(/^(-?[\d.]+)/); // match numbers possibly with leading minus
  if (match) {
    return { quantity: parseFloat(match[1]) || 0, unit: (str.replace(match[1], "") || "").trim() };
  }
  return { quantity: 0, unit: "Data Not Available" };
}

const getIngredientsFromDish = async (dish) => {
  const res = await fetch("http://16.170.211.162:8001/api/ingredients", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ dish_name: dish }),
  });
  if (!res.ok) throw new Error("Could not fetch ingredients");
  const data = await res.json();

  // Expecting: { ingredients: { "flour": "1 cup", ... }, serving_size: "1 slice (100 g)" }
  if (data && data.ingredients) {
    return {
      ingredients: Object.entries(data.ingredients).map(([name, qty]) => {
        const { quantity, unit } = parseQuantity(qty);
        return { name, quantity, unit };
      }),
      servingSize: data.serving_size || null,
    };
  }
  return { ingredients: [], servingSize: null };
};

  const fetchDishNutrition = async (payload) => {
    const res = await fetch("http://16.170.211.162:8001/api/nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("Could not fetch nutrition");
    const data = await res.json();
    // Expecting: { matched_dish_name, nutrition_per_serving: {...}, serving_size }
    return {
      matchedDish: data.matched_dish_name || data.input_dish_name || payload.dish_name,
      nutrition: data.nutrition_per_serving || data.nutrition || {},
      servingSize: data.serving_size || null
    };
  };

  const recalculateRecipeNutrition = async () => {
    try {
      if (ingredientsList.length === 0) {
        setError("Please add at least one ingredient.");
        return;
      }
  
      let totalNutrition = {};
      const totalWeight = calculateTotalWeight(ingredientsList);
  
      for (let ing of ingredientsList) {
        const data = await fetchIngredientNutrition(ing.name);
        const nutritionObj = data?.nutrition_data || data?.nutrition_per_100g || data?.nutrition || data;
        const grams = ing.quantity * (unitsConversion[ing.unit]?.factor || "NaN");
  
        for (const [nutrient, value] of Object.entries(nutritionObj || {})) {
          const num = typeof value === "number" ? value : parseFloat(value) || 0;
          const scaledValue = (num * grams) / 100;
          totalNutrition[nutrient] = (totalNutrition[nutrient] || 0) + scaledValue;
        }
      }

      // Update serving size based on total weight
      const newServingSize = editableServingSize || `Total: ${totalWeight.toFixed(0)}g`;
      
      setDishNutrition({
        nutrition: totalNutrition,
        servingSize: newServingSize,
      });
      
      // Update editable serving size if not already set
      if (!editableServingSize) {
        setEditableServingSize(newServingSize);
      }
    } catch (err) {
      setError(err.message || String(err));
    }
  };
  
  const fetchIngredientNutrition = async (ingredient) => {
    const res = await fetch("http://16.170.211.162:8001/api/ingredient_nutrition", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dish_name: ingredient }),
    });
    if (!res.ok) throw new Error("Could not fetch nutrition for " + ingredient);
    return await res.json();
  };

  const fetchRecipeSuggestions = async (query) => {
    try {
      const res = await fetch("http://16.170.211.162:8001/api/autocomplete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dish_name: query }),
      });
      if (!res.ok) {
        setRecipeSuggestions([]);
        return;
      }
      const data = await res.json();
      let names = [];
      if (Array.isArray(data)) names = data;
      else if (data.top_matches && Array.isArray(data.top_matches)) {
        names = data.top_matches.map(m => (typeof m === "string" ? m : m.name || ""));
      } else if (data.suggestions && Array.isArray(data.suggestions)) {
        names = data.suggestions;
      } else if (data.matched_dish_name) {
        names = [data.matched_dish_name];
      }
      setRecipeSuggestions(names.filter(Boolean));
    } catch (err) {
      console.error("Recipe autocomplete failed", err);
      setRecipeSuggestions([]);
    }
  };

  const fetchIngredientSuggestions = async (query) => {
    try {
      const res = await fetch(
        "http://16.170.211.162:8001/api/nearest_ingredient?k=5",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({ dish_name: query }),
        }
      );

      if (!res.ok) {
        setIngredientSuggestions([]);
        return;
      }

      const data = await res.json();

      // Parse `matches[].food_name` if present
      let names = [];
      if (Array.isArray(data?.matches)) {
        names = data.matches
          .map((m) => (typeof m === "string" ? m : m.food_name || m.name || ""))
          .filter(Boolean);
      } else if (Array.isArray(data)) {
        names = data;
      } else if (Array.isArray(data?.top_matches)) {
        names = data.top_matches
          .map((m) => (m.food_name || m.name || ""))
          .filter(Boolean);
      } else if (Array.isArray(data?.suggestions)) {
        names = data.suggestions.filter(Boolean);
      }

      setIngredientSuggestions([...new Set(names)]);
    } catch (err) {
      console.error("Ingredient autocomplete failed", err);
      setIngredientSuggestions([]);
    }
  };

  // ---------------------------
  // Debounced effects
  // ---------------------------
  useEffect(() => {
    if (dishName.trim().length > 1) {
      const t = setTimeout(() => {
        fetchRecipeSuggestions(dishName.trim());
        setShowRecipeSuggestions(true);
      }, 300);
      return () => clearTimeout(t);
    } else {
      setRecipeSuggestions([]);
      setShowRecipeSuggestions(false);
    }
  }, [dishName]);

  useEffect(() => {
    if (ingredientsInput.trim().length > 1) {
      const t = setTimeout(() => {
        fetchIngredientSuggestions(ingredientsInput.trim());
        setShowIngredientSuggestions(true);
      }, 300);
      return () => clearTimeout(t);
    } else {
      setIngredientSuggestions([]);
      setShowIngredientSuggestions(false);
    }
  }, [ingredientsInput]);

  // ---------------------------
  // Handlers
  // ---------------------------
  const handleDishSubmit = async (e) => {
    e.preventDefault();
    try {
      setError("");
      setIngredientsList([]);
      setDishNutrition(null);
      setEditableServingSize("");

      const { ingredients, servingSize } = await getIngredientsFromDish(dishName);
      setIngredientsList(ingredients);

      const { matchedDish, nutrition, servingSize: nutritionServingSize } =
        await fetchDishNutrition({ dish_name: dishName });

      setDishName(matchedDish);
      const finalServingSize = nutritionServingSize || servingSize || "100g";
      setDishNutrition({
        nutrition,
        servingSize: finalServingSize,
      });
      setEditableServingSize(finalServingSize);

      setShowRecipeSuggestions(false);
    } catch (err) {
      setError(err.message || String(err));
    }
  };

  const handleRecipeSuggestionClick = (s) => {
    setDishName(s);
    setShowRecipeSuggestions(false);
  };

  const handleIngredientSuggestionClick = (s) => {
    setIngredientsInput(s);
    setShowIngredientSuggestions(false);
  };

  const addIngredient = () => {
    if (!ingredientsInput.trim() || !quantity || isNaN(quantity) || !unit) {
      setError("Please enter ingredient, quantity, and unit.");
      return;
    }
    setIngredientList(prev => [
      ...prev,
      { name: ingredientsInput.trim(), quantity: Number(quantity), unit }
    ]);
    setIngredientsInput("");
    setQuantity("");
    setUnit("");
    setError("");
  };

  const calculateTotalNutrition = async () => {
    try {
      if (ingredientList.length === 0) {
        setError("Please add at least one ingredient.");
        return;
      }

      let totalNutrition = {};
      const totalWeight = calculateTotalWeight(ingredientList);
      setError("");

      for (let ing of ingredientList) {
        const data = await fetchIngredientNutrition(ing.name);
        const nutritionObj = data?.nutrition_data || data?.nutrition_per_100g || data?.nutrition || data;
        const grams = ing.quantity * (unitsConversion[ing.unit]?.factor || "NaN");

        for (const [nutrient, value] of Object.entries(nutritionObj || {})) {
          const num = typeof value === "number" ? value : parseFloat(value) || 0;
          const scaledValue = (num * grams) / 100;
          totalNutrition[nutrient] = (totalNutrition[nutrient] || 0) + scaledValue;
        }
      }

      setTotalServingSize(`Total: ${totalWeight.toFixed(0)}`);
      setIngredientSearchResults(totalNutrition);
    } catch (err) {
      setError(err.message || String(err));
    }
  };

  const handleServingSizeUpdate = (newServingSize) => {
    setEditableServingSize(newServingSize);
    if (dishNutrition) {
      setDishNutrition({
        ...dishNutrition,
        servingSize: newServingSize
      });
    }
  };

  // ---------------------------
  // Render
  // ---------------------------
  return (
    <div style={{ padding: "2rem", fontFamily: "Arial, sans-serif" }}>
      <h1 style={{ color: "#333", marginBottom: "2rem" }}>Nutrition Calculator</h1>

      {/* Tabs Header */}
      <div style={{ marginBottom: "2rem" }}>
        <button
          style={{
            padding: "0.75rem 1.5rem",
            marginRight: "0.5rem",
            border: "1px solid #ddd",
            backgroundColor: activeTab === "dish" ? "#28a745" : "#f8f9fa",
            color: activeTab === "dish" ? "white" : "#333",
            borderRadius: "4px",
            cursor: "pointer"
          }}
          onClick={() => setActiveTab("dish")}
        >
          Dish Calculator
        </button>
        <button
          style={{
            padding: "0.75rem 1.5rem",
            border: "1px solid #ddd",
            backgroundColor: activeTab === "ingredient" ? "#28a745" : "#f8f9fa",
            color: activeTab === "ingredient" ? "white" : "#333",
            borderRadius: "4px",
            cursor: "pointer"
          }}
          onClick={() => setActiveTab("ingredient")}
        >
          Ingredient Calculator
        </button>
      </div>

      {/* Dish Tab */}
      {activeTab === "dish" && (
        <div style={{ marginBottom: "2rem" }}>
          <form onSubmit={handleDishSubmit} style={{ marginBottom: "2rem" }}>
            <div style={{ marginBottom: "1rem" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                Dish Name:
              </label>
              <input
                type="text"
                value={dishName}
                onChange={(e) => setDishName(e.target.value)}
                onFocus={() => { if (dishName.trim().length > 1) setShowRecipeSuggestions(true); }}
                autoComplete="off"
                placeholder="Type recipe name..."
                style={{ 
                  width: "300px", 
                  padding: "0.5rem", 
                  border: "1px solid #ddd", 
                  borderRadius: "4px",
                  marginRight: "1rem"
                }}
              />
              <button 
                type="submit"
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer"
                }}
              >
                Get Dish Nutrition
              </button>
            </div>

            {showRecipeSuggestions && recipeSuggestions.length > 0 && (
              <ul style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                border: "1px solid #ddd",
                borderRadius: "4px",
                maxHeight: "200px",
                overflowY: "auto",
                backgroundColor: "white",
                position: "absolute",
                width: "300px",
                zIndex: 1000
              }}>
                {recipeSuggestions.map((s, i) => (
                  <li 
                    key={i} 
                    onClick={() => handleRecipeSuggestionClick(s)}
                    style={{
                      padding: "0.5rem",
                      cursor: "pointer",
                      borderBottom: "1px solid #eee"
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                    onMouseLeave={(e) => e.target.style.backgroundColor = "white"}
                  >
                    {s}
                  </li>
                ))}
              </ul>
            )}
          </form>

          {ingredientsList.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h2 style={{ color: "#333", marginBottom: "1rem" }}>Ingredients</h2>
              {ingredientsList.map((item, idx) => (
                <div key={idx} style={{ display: "flex", gap: "8px", marginBottom: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => {
                      const newList = [...ingredientsList];
                      newList[idx].name = e.target.value;
                      setIngredientsList(newList);
                    }}
                    style={{ flex: 1, padding: "0.25rem", border: "1px solid #ddd", borderRadius: "4px" }}
                  />
                  <input
                    type="number"
                    value={item.quantity === -1? "NaN": item.quantity}
                    min={0}
                    onChange={(e) => {
                      const newList = [...ingredientsList];
                      newList[idx].quantity = e.target.value;
                      setIngredientsList(newList);
                    }}
                    style={{ width: "80px", padding: "0.25rem", border: "1px solid #ddd", borderRadius: "4px" }}
                  />
                  <select
                    value={item.unit}
                    onChange={(e) => {
                      const newList = [...ingredientsList];
                      newList[idx].unit = e.target.value;
                      setIngredientsList(newList);
                    }}
                    style={{ padding: "0.25rem", border: "1px solid #ddd", borderRadius: "4px" }}
                  >
                    {Object.entries(unitsConversion).map(([key, { label }]) => (
                      <option key={key} value={key}>{label}</option>
                    ))}
                  </select>
                  <button 
                    onClick={() => {
                      setIngredientsList(ingredientsList.filter((_, i) => i !== idx));
                    }}
                    style={{
                      padding: "0.25rem 0.5rem",
                      color: "black",
                      border: "black",
                      borderRadius: "4px",
                      cursor: "pointer"
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
              
              <div style={{ marginTop: "1rem" }}>
                <button 
                  onClick={() => {
                    setIngredientsList([
                      ...ingredientsList,
                      { name: "", quantity: 0, unit: "" }
                    ]);
                  }}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                    marginRight: "0.5rem"
                  }}
                >
                  + Add Ingredient
                </button>
                <button 
                  onClick={recalculateRecipeNutrition}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer"
                  }}
                >
                  Recalculate Nutrition
                </button>
              </div>
            </div>
          )}

          {dishNutrition && (
            <div>
              <h2 style={{ color: "#333", marginBottom: "1rem" }}>
                Nutrition Per Serving for "{dishName}"
              </h2>
              <NutritionTable 
                nutritionData={dishNutrition.nutrition} 
                servingSize={dishNutrition.servingSize}
                onServingSizeChange={handleServingSizeUpdate}
                showServingSizeEditor={true}
              />
            </div>
          )}
        </div>
      )}

      {/* Ingredient Tab */}
      {activeTab === "ingredient" && (
        <div>
          <div style={{ marginBottom: "2rem" }}>
            <div style={{ display: "flex", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                  Ingredient:
                </label>
                <input
                  type="text"
                  value={ingredientsInput}
                  onChange={(e) => setIngredientsInput(e.target.value)}
                  onFocus={() => { if (ingredientsInput.trim().length > 1) setShowIngredientSuggestions(true); }}
                  placeholder="Type an ingredient..."
                  autoComplete="off"
                  style={{ 
                    width: "200px", 
                    padding: "0.5rem", 
                    border: "1px solid #ddd", 
                    borderRadius: "4px"
                  }}
                />

                {showIngredientSuggestions && ingredientSuggestions.length > 0 && (
                  <ul style={{
                    listStyle: "none",
                    padding: 0,
                    margin: 0,
                    border: "1px solid #ddd",
                    borderRadius: "4px",
                    maxHeight: "200px",
                    overflowY: "auto",
                    backgroundColor: "white",
                    position: "absolute",
                    width: "200px",
                    zIndex: 1000
                  }}>
                    {ingredientSuggestions.map((s, i) => (
                      <li 
                        key={i} 
                        onClick={() => handleIngredientSuggestionClick(s)}
                        style={{
                          padding: "0.5rem",
                          cursor: "pointer",
                          borderBottom: "1px solid #eee"
                        }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = "#f8f9fa"}
                        onMouseLeave={(e) => e.target.style.backgroundColor = "white"}
                      >
                        {s}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                  Quantity:
                </label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  style={{ 
                    width: "100px", 
                    padding: "0.5rem", 
                    border: "1px solid #ddd", 
                    borderRadius: "4px"
                  }}
                />
              </div>

              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "bold" }}>
                  Unit:
                </label>
                <select 
                  value={unit} 
                  onChange={(e) => setUnit(e.target.value)}
                  style={{ 
                    padding: "0.5rem", 
                    border: "1px solid #ddd", 
                    borderRadius: "4px"
                  }}
                >
                  <option value="">Select unit</option>
                  {Object.entries(unitsConversion).map(([key, { label }]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>

              <div style={{ alignSelf: "flex-end" }}>
                <button 
                  type="button" 
                  onClick={addIngredient}
                  style={{
                    padding: "0.5rem 1rem",
                    backgroundColor: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer"
                  }}
                >
                  + Add Ingredient
                </button>
              </div>
            </div>
          </div>

          {ingredientList.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <h2 style={{ color: "#333", marginBottom: "1rem" }}>Ingredients List</h2>
              <ul style={{ listStyle: "none", padding: 0 }}>
                {ingredientList.map((ing, idx) => (
                  <li key={idx} style={{ 
                    padding: "0.5rem", 
                    marginBottom: "0.25rem", 
                    backgroundColor: "#f8f9fa", 
                    borderRadius: "4px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center"
                  }}>
                    <span>
                      {ing.name} - {ing.quantity} {unitsConversion[ing.unit]?.label}
                    </span>
                    <button
                      onClick={() => setIngredientList(ingredientList.filter((_, i) => i !== idx))}
                      style={{
                        padding: "0.25rem 0.5rem",
                        color: "black",
                        backgroundColor: "#e1e4e2ff",
                        border: "black",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "12px"
                      }}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
              <button 
                onClick={calculateTotalNutrition}
                style={{
                  padding: "0.75rem 1.5rem",
                  backgroundColor: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                  fontSize: "16px"
                }}
              >
                Calculate Total Nutrition
              </button>
            </div>
          )}

          {ingredientSearchResults && (
            <div>
              <h2 style={{ color: "#333", marginBottom: "1rem" }}>Total Nutrition</h2>
              <NutritionTable 
                nutritionData={ingredientSearchResults} 
                servingSize={totalServingSize}
                onServingSizeChange={setTotalServingSize}
                showServingSizeEditor={true}
              />
            </div>
          )}
        </div>
      )}

      {error && (
        <div style={{
          padding: "1rem",
          backgroundColor: "#f8d7da",
          color: "#721c24",
          border: "1px solid #f5c6cb",
          borderRadius: "4px",
          marginTop: "1rem"
        }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default App;
