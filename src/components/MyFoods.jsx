import { useState, useEffect } from "react";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  deleteDoc,
} from "firebase/firestore";
import { db, auth } from "../firebase";
import { Pencil, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function MyFoods() {
  const [myFoodItems, setMyFoodItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState("all");
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const foodsQuery = query(
      collection(db, "foods"),
      where("restaurantId", "==", user.uid)
    );
    const unsubscribe = onSnapshot(foodsQuery, (snapshot) => {
      const foods = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setMyFoodItems(foods);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (foodId) => {
    if (!window.confirm("Are you sure you want to delete this food item?"))
      return;
    try {
      await deleteDoc(doc(db, "foods", foodId));
      alert("Food deleted successfully!");
    } catch (err) {
      console.error(err);
      alert("Failed to delete food item.");
    }
  };

  const filteredFoods = myFoodItems.filter((food) => {
    if (filterCategory === "all") return true;
    return food.category === filterCategory;
  });

  if (loading) return <p className="text-center py-6">Loading foods...</p>;
  

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Sticky header */}
 

      <div className="sticky top-12 bg-white z-30 p-4 rounded-b-xl shadow-md flex flex-col sm:flex-row sm:justify-between items-start sm:items-center mb-4">
        <h2 className="text-2xl font-bold mb-2 sm:mb-0">
          My Food Items ({myFoodItems.length})
        </h2>
        <div className="flex items-center space-x-2">
          <label className="font-medium">Filter by Category:</label>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border rounded-lg px-3 py-2 focus:ring focus:ring-green-200"
          >
            <option value="all">All Categories</option>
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

      {filteredFoods.length === 0 ? (
        <p className="text-gray-500 text-center py-10">
          No foods found in this category.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredFoods.map((food) => (
            <div
              key={food.id}
              className={`bg-white rounded-2xl shadow-md p-4 flex flex-col justify-between hover:shadow-lg transition`}
            >
              {food.imageUrl && (
                <img
                  src={food.imageUrl}
                  alt={food.name}
                  className="w-full h-40 object-cover rounded-md mb-3"
                />
              )}
              <div>
                <h3 className="font-semibold text-lg">{food.name}</h3>
                <p className="text-sm text-gray-600">{food.description}</p>
                <p className="mt-1 text-xs text-gray-500">{food.category}</p>
                <p
                  className={`mt-2 font-bold ${
                    food.isVeg ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {food.isVeg ? "Vegetarian" : "Non-Vegetarian"} • ₹{food.price}
                </p>
              </div>

              {/* Icon Buttons */}
              <div className="mt-3 flex space-x-2 justify-end">
                <button
                  onClick={() =>
                    navigate(`/restaurant-dashboard/edit-food/${food.id}`)
                  }
                  className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition"
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={() => handleDelete(food.id)}
                  className="bg-red-500 hover:bg-red-600 p-2 rounded"
                  title="Delete Food"
                >
                  <Trash2 size={18} color="white" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
