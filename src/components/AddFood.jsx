import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  doc,
  getDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  query,
  where,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { useRestaurant } from "../context/RestaurantContext";
import { useNavigate } from "react-router-dom";

export default function AddFood() {
  const { restaurant } = useRestaurant();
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
  const navigate = useNavigate();

  // Cloudinary config
  const CLOUDINARY_CLOUD_NAME = "dttau3ddh";
  const CLOUDINARY_UPLOAD_PRESET = "Food_Preset";

  // If restaurant is not approved, prevent adding foods
  useEffect(() => {
    if (!restaurant || !restaurant.approved) return;

    const foodsQuery = query(
      collection(db, "foods"),
      where("restaurantId", "==", restaurant.uid)
    );

    const unsubscribe = onSnapshot(foodsQuery, (snapshot) => {
      const foods = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setMyFoodItems(foods);
    });

    return () => unsubscribe();
  }, [restaurant]);

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "food_images");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      {
        method: "POST",
        body: formData,
      }
    );
    if (!response.ok) throw new Error("Failed to upload image");
    const data = await response.json();
    return data.secure_url;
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
    if (!restaurant || !restaurant.approved) {
      alert("You need to be a verified restaurant to add food!");
      return;
    }

    // Ensure restaurant has at least basic address fields
    if (!restaurant.address || !restaurant.city || !restaurant.pin) {
      alert(
        "Your restaurant profile must have a valid complete address before adding food!"
      );
      return;
    }

    setLoading(true);

    try {
      if (!foodForm.name || !foodForm.price || !foodForm.category) {
        alert("Please fill in all required fields");
        setLoading(false);
        return;
      }

      if (isNaN(foodForm.price) || parseFloat(foodForm.price) <= 0) {
        alert("Please enter a valid price");
        setLoading(false);
        return;
      }

      let imageUrl = editingFood?.imageUrl || "";
      if (foodImage) imageUrl = await uploadImageToCloudinary(foodImage);

      // Construct full location string
      const locationString = `${restaurant.address}, ${restaurant.city} - ${restaurant.pin}`;

      const foodData = {
        name: foodForm.name,
        description: foodForm.description,
        price: parseFloat(foodForm.price),
        category: foodForm.category,
        isVeg: foodForm.isVeg,
        isAvailable: foodForm.isAvailable,
        imageUrl,
        restaurantId: restaurant.uid,
        restaurantName: restaurant.name || "Unnamed Restaurant",
        restaurantLocation: locationString, // full address
        updatedAt: new Date(),
      };

      if (editingFood) {
        await updateDoc(doc(db, "foods", editingFood.id), foodData);
        alert("Food item updated!");
        setEditingFood(null);
      } else {
        await addDoc(collection(db, "foods"), {
          ...foodData,
          createdAt: new Date(),
        });
        alert("Food item added!");
      }

      resetForm();
    } catch (err) {
      console.error("Error saving food item:", err);
      alert("Failed to save food. See console.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFoodForm({
      name: "",
      description: "",
      price: "",
      category: "",
      isVeg: true,
      isAvailable: true,
    });
    setFoodImage(null);
    setEditingFood(null);

    const fileInput = document.querySelector('input[type="file"]');
    if (fileInput) fileInput.value = "";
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
    if (!window.confirm("Delete this food item?")) return;
    try {
      await deleteDoc(doc(db, "foods", foodId));
      alert("Deleted successfully!");
    } catch (err) {
      console.error("Delete error:", err);
      alert("Failed to delete food");
    }
  };

  const toggleAvailability = async (food) => {
    try {
      await updateDoc(doc(db, "foods", food.id), {
        isAvailable: !food.isAvailable,
        updatedAt: new Date(),
      });
    } catch (err) {
      console.error("Availability toggle error:", err);
      alert("Failed to update availability");
    }
  };

  if (!restaurant) return <p className="text-center mt-10">Loading...</p>;
  if (!restaurant.approved)
    return (
      <div className="max-w-xl mx-auto p-6 bg-yellow-50 rounded-2xl shadow mt-10 text-center">
        <h2 className="text-xl font-bold mb-4">Complete Your Profile</h2>
        <p className="text-gray-700 mb-4">
          Your account is under verification. Once verified, you can add food
          and receive orders.
        </p>
        <button
          onClick={() => navigate("/restaurant-dashboard/edit-profile")}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Complete Profile
        </button>
      </div>
    );

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Add / Edit Form */}
      <div className="bg-white p-6 rounded-2xl shadow-md">
        <h2 className="text-2xl font-bold mb-4">
          {editingFood ? "Edit Food Item" : "Add New Food Item"}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {" "}
          {/* Name */}{" "}
          <div>
            {" "}
            <label className="block text-sm font-medium">
              Food Name *
            </label>{" "}
            <input
              type="text"
              name="name"
              value={foodForm.name}
              onChange={handleInputChange}
              className="mt-1 block w-full border rounded-md p-2"
              required
            />{" "}
          </div>{" "}
          {/* Description */}{" "}
          <div>
            {" "}
            <label className="block text-sm font-medium">
              Description
            </label>{" "}
            <textarea
              name="description"
              value={foodForm.description}
              onChange={handleInputChange}
              className="mt-1 block w-full border rounded-md p-2"
              rows="3"
            />{" "}
          </div>{" "}
          <div className="grid grid-cols-[auto,1fr] gap-4 items-end">
            {/* Price */}
            <div>
              <label className="block text-sm font-medium">Price (₹) *</label>
              <input
                type="number"
                name="price"
                value={foodForm.price}
                onChange={handleInputChange}
                className="mt-1 block w-24 border rounded-md p-2"
                min="0"
                step="0.01"
                required
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-medium">Category *</label>
              <select
                name="category"
                value={foodForm.category}
                onChange={handleInputChange}
                className="mt-1 block w-full border rounded-md p-2"
                required
              >
                <option value="">Select a category</option>
                <option value="starter">Starter</option>
                <option value="appetizers">Appetizers</option>{" "}
                <option value="main-course">Main Course</option>{" "}
                <option value="desserts">Desserts</option>{" "}
                <option value="beverages">Beverages</option>{" "}
                <option value="snacks">Snacks</option>{" "}
                <option value="chinese">Chinese</option>{" "}
                <option value="indian">Indian</option>{" "}
                <option value="continental">Continental</option>{" "}
              </select>
            </div>
          </div>
          {/* Image */}{" "}
          <div>
            {" "}
            <label className="block text-sm font-medium">Food Image</label>{" "}
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="mt-1"
            />{" "}
            {editingFood?.imageUrl && !foodImage && (
              <p className="text-xs text-gray-500 mt-1">
                {" "}
                Current image will be kept if you don’t upload a new one{" "}
              </p>
            )}{" "}
          </div>{" "}
          {/* Checkboxes */}{" "}
          <div className="flex items-center space-x-4">
            {" "}
            <label className="flex items-center space-x-2">
              {" "}
              <input
                type="checkbox"
                name="isVeg"
                checked={foodForm.isVeg}
                onChange={handleInputChange}
              />{" "}
              <span>Vegetarian</span>{" "}
            </label>{" "}
            <label className="flex items-center space-x-2">
              {" "}
              <input
                type="checkbox"
                name="isAvailable"
                checked={foodForm.isAvailable}
                onChange={handleInputChange}
              />{" "}
              <span>Available</span>{" "}
            </label>{" "}
          </div>{" "}
          {/* Buttons */}{" "}
          <div className="flex space-x-4">
            {" "}
            <button
              type="submit"
              disabled={loading}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
            >
              {" "}
              {loading
                ? "Saving..."
                : editingFood
                ? "Update Food"
                : "Add Food"}{" "}
            </button>{" "}
            {editingFood && (
              <button
                type="button"
                onClick={resetForm}
                className="bg-gray-300 hover:bg-gray-400 px-4 py-2 rounded"
              >
                {" "}
                Cancel{" "}
              </button>
            )}{" "}
          </div>{" "}
        </form>
      </div>

      {/* My Foods */}
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">
          My Food Items ({myFoodItems.length})
        </h2>
        {myFoodItems.length === 0 ? (
          <p className="text-gray-500">No foods added yet.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {myFoodItems.map((food) => (
              <div
                key={food.id}
                className={`p-4 rounded-2xl shadow-md flex flex-col justify-between bg-white ${
                  !food.isAvailable ? "opacity-60" : ""
                }`}
              >
                {food.imageUrl && (
                  <img
                    src={food.imageUrl}
                    alt={food.name}
                    className="w-full h-40 object-cover rounded-md mb-2"
                  />
                )}
                <h3 className="font-semibold">{food.name}</h3>
                <p className="text-sm text-gray-600">{food.description}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {food.restaurantName} • {food.restaurantLocation}
                </p>
                <p className="font-bold text-red-500 mt-2">₹{food.price}</p>
                <div className="mt-2 flex space-x-2">
                  <button
                    onClick={() => toggleAvailability(food)}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-2 py-1 rounded text-xs"
                  >
                    {food.isAvailable ? "Mark Unavailable" : "Mark Available"}
                  </button>
                  <button
                    onClick={() => handleEdit(food)}
                    className="bg-yellow-400 hover:bg-yellow-500 text-white px-2 py-1 rounded text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(food.id)}
                    className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded text-xs"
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
