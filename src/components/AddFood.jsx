import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { db, auth } from "../firebase";

export default function AddFood() {
  const [foodForm, setFoodForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    isVeg: true,
    isAvailable: true,
  });
  const [foodImage, setFoodImage] = useState(null);
  const [myFoodItems, setMyFoodItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingFood, setEditingFood] = useState(null);

  // Cloudinary configuration
  const CLOUDINARY_CLOUD_NAME = "dttau3ddh";
  const CLOUDINARY_UPLOAD_PRESET = "Food_Preset";

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Listen to restaurant's food items
    const foodQuery = collection(db, "restaurants", user.uid, "foods");

    const unsubscribe = onSnapshot(foodQuery, (snapshot) => {
      const foods = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMyFoodItems(foods);
    });

    return () => unsubscribe();
  }, []);

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "food_images");

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload image to Cloudinary");
      }

      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      throw error;
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFoodForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    setFoodImage(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);

    try {
      // Validation
      if (!foodForm.name || !foodForm.price || !foodForm.category) {
        alert("Please fill in all required fields");
        return;
      }

      if (isNaN(foodForm.price) || parseFloat(foodForm.price) <= 0) {
        alert("Please enter a valid price");
        return;
      }

      let imageUrl = "";

      // Upload image if provided
      if (foodImage) {
        try {
          imageUrl = await uploadImageToCloudinary(foodImage);
        } catch (error) {
          alert("Failed to upload image. Please try again.");
          return;
        }
      }

      const foodData = {
        name: foodForm.name,
        description: foodForm.description,
        price: parseFloat(foodForm.price),
        category: foodForm.category,
        isVeg: foodForm.isVeg,
        isAvailable: foodForm.isAvailable,
        imageUrl: imageUrl,
        restaurantId: user.uid,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (editingFood) {
        // Update existing food item
        await updateDoc(
          doc(db, "restaurants", user.uid, "foods", editingFood.id),
          {
            ...foodData,
            updatedAt: new Date(),
          }
        );

        setEditingFood(null);
        alert("Food item updated successfully!");
      } else {
        // Add new food item
        await addDoc(
          collection(db, "restaurants", user.uid, "foods"),
          foodData
        );
        alert("Food item added successfully!");
      }

      // Reset form
      setFoodForm({
        name: "",
        description: "",
        price: "",
        category: "",
        isVeg: true,
        isAvailable: true,
      });
      setFoodImage(null);

      // Reset file input
      const fileInput = document.querySelector('input[type="file"]');
      if (fileInput) fileInput.value = "";
    } catch (error) {
      console.error("Error saving food item:", error);
      alert("Failed to save food item. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (food) => {
    setEditingFood(food);
    setFoodForm({
      name: food.name,
      description: food.description || "",
      price: food.price.toString(),
      category: food.category,
      isVeg: food.isVeg,
      isAvailable: food.isAvailable,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (foodId) => {
    if (window.confirm("Are you sure you want to delete this food item?")) {
      try {
        await deleteDoc(doc(db, "restaurants", user.uid, "foods", foodId));
        alert("Food item deleted successfully!");
      } catch (error) {
        console.error("Error deleting food item:", error);
        alert("Failed to delete food item. Please try again.");
      }
    }
  };

  const toggleAvailability = async (food) => {
    try {
      await updateDoc(doc(db, "restaurants", user.uid, "foods", food.id), {
  isAvailable: !food.isAvailable,
  updatedAt: new Date()
});

    } catch (error) {
      console.error("Error updating availability:", error);
      alert("Failed to update availability. Please try again.");
    }
  };

  const cancelEdit = () => {
    setEditingFood(null);
    setFoodForm({
      name: "",
      description: "",
      price: "",
      category: "",
      isVeg: true,
      isAvailable: true,
    });
    setFoodImage(null);
  };

  return (
    <div className="add-food-container">
      <div className="add-food-form">
        <h2>{editingFood ? "Edit Food Item" : "Add New Food Item"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Food Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={foodForm.name}
              onChange={handleInputChange}
              placeholder="e.g., Butter Chicken"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={foodForm.description}
              onChange={handleInputChange}
              placeholder="Describe your food item..."
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="price">Price (₹) *</label>
              <input
                type="number"
                id="price"
                name="price"
                value={foodForm.price}
                onChange={handleInputChange}
                placeholder="0.00"
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="category">Category *</label>
              <select
                id="category"
                name="category"
                value={foodForm.category}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Category</option>
                <option value="appetizers">Appetizers</option>
                <option value="main-course">Main Course</option>
                <option value="desserts">Desserts</option>
                <option value="beverages">Beverages</option>
                <option value="snacks">Snacks</option>
                <option value="chinese">Chinese</option>
                <option value="indian">Indian</option>
                <option value="continental">Continental</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="foodImage">Food Image</label>
            <input
              type="file"
              id="foodImage"
              accept="image/*"
              onChange={handleImageChange}
            />
          </div>

          <div className="checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isVeg"
                checked={foodForm.isVeg}
                onChange={handleInputChange}
              />
              Vegetarian
            </label>

            <label className="checkbox-label">
              <input
                type="checkbox"
                name="isAvailable"
                checked={foodForm.isAvailable}
                onChange={handleInputChange}
              />
              Available
            </label>
          </div>

          <div className="form-actions">
            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : editingFood ? "Update Food" : "Add Food"}
            </button>
            {editingFood && (
              <button type="button" onClick={cancelEdit} className="cancel-btn">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="my-foods">
        <h2>My Food Items ({myFoodItems.length})</h2>

        {myFoodItems.length === 0 ? (
          <div className="empty-state">
            <p>No food items added yet. Add your first food item above!</p>
          </div>
        ) : (
          <div className="food-grid">
            {myFoodItems.map((food) => (
              <div
                key={food.id}
                className={`food-card ${
                  !food.isAvailable ? "unavailable" : ""
                }`}
              >
                {food.imageUrl && (
                  <div className="food-image">
                    <img src={food.imageUrl} alt={food.name} />
                  </div>
                )}

                <div className="food-info">
                  <div className="food-header">
                    <h3>{food.name}</h3>
                    <div className="food-badges">
                      {food.isVeg && <span className="veg-badge">🟢 VEG</span>}
                      {!food.isVeg && (
                        <span className="non-veg-badge">🔴 NON-VEG</span>
                      )}
                    </div>
                  </div>

                  {food.description && (
                    <p className="food-description">{food.description}</p>
                  )}

                  <div className="food-details">
                    <span className="price">₹{food.price}</span>
                    <span className="category">{food.category}</span>
                  </div>

                  <div className="food-status">
                    <span
                      className={`status ${
                        food.isAvailable ? "available" : "unavailable"
                      }`}
                    >
                      {food.isAvailable ? "✅ Available" : "❌ Unavailable"}
                    </span>
                  </div>
                </div>

                <div className="food-actions">
                  <button
                    onClick={() => toggleAvailability(food)}
                    className="toggle-btn"
                  >
                    {food.isAvailable ? "Mark Unavailable" : "Mark Available"}
                  </button>
                  <button onClick={() => handleEdit(food)} className="edit-btn">
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(food.id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
