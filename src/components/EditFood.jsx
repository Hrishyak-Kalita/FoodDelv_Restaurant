import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

export default function EditFood() {
  const { foodId } = useParams();
  const navigate = useNavigate();

  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newImage, setNewImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
  const CLOUDINARY_API_KEY = import.meta.env.VITE_CLOUDINARY_API_KEY;
  const CLOUDINARY_API_SECRET = import.meta.env.VITE_CLOUDINARY_API_SECRET;

  useEffect(() => {
    const fetchFood = async () => {
      const snap = await getDoc(doc(db, "foods", foodId));
      if (snap.exists()) {
        setFood(snap.data());
      } else {
        alert("Food not found!");
        navigate("/restaurant-dashboard/my-foods");
      }
      setLoading(false);
    };
    fetchFood();
  }, [foodId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFood((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleImageChange = (e) => {
    if (e.target.files[0]) setNewImage(e.target.files[0]);
  };

  const uploadImageToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "food_images");

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData }
    );

    if (!response.ok) throw new Error("Image upload failed");
    const data = await response.json();
    return { url: data.secure_url, publicId: data.public_id };
  };

  const deleteImageFromCloudinary = async (publicId) => {
    if (!publicId) return;
    const timestamp = Math.floor(Date.now() / 1000);
    const stringToSign = `public_id=${publicId}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`;
    const sha1 = (await import("crypto")).default.createHash("sha1").update(stringToSign).digest("hex");

    const formData = new FormData();
    formData.append("public_id", publicId);
    formData.append("timestamp", timestamp);
    formData.append("api_key", CLOUDINARY_API_KEY);
    formData.append("signature", sha1);

    await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`, {
      method: "POST",
      body: formData,
    });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!food.name || !food.price || !food.category) {
      alert("Please fill all required fields");
      return;
    }

    setUploading(true);

    try {
      let updatedFood = { ...food };

      if (newImage) {
        // Delete old image if exists
        if (food.imagePublicId) await deleteImageFromCloudinary(food.imagePublicId);

        // Upload new image
        const { url, publicId } = await uploadImageToCloudinary(newImage);
        updatedFood.imageUrl = url;
        updatedFood.imagePublicId = publicId;
      }

      await updateDoc(doc(db, "foods", foodId), {
        ...updatedFood,
        price: parseFloat(updatedFood.price),
        updatedAt: new Date(),
      });

      alert("Food updated successfully!");
      navigate("/restaurant-dashboard/my-foods");
    } catch (err) {
      console.error("Error updating food:", err);
      alert("Failed to update food.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p className="text-center mt-6">Loading food...</p>;
  if (!food) return null;

  return (
    <div className="max-w-2xl mx-auto bg-white p-6 rounded-xl shadow-md mt-6">
      <h2 className="text-2xl font-bold mb-4 text-center">Edit Food Item</h2>
      <form onSubmit={handleUpdate} className="space-y-4">
        <input
          type="text"
          name="name"
          value={food.name}
          onChange={handleChange}
          placeholder="Food Name"
          className="w-full border rounded-lg p-3"
          required
        />

        <input
          type="number"
          name="price"
          value={food.price}
          onChange={handleChange}
          placeholder="Price"
          className="w-full border rounded-lg p-3"
          required
        />

        <select
          name="category"
          value={food.category}
          onChange={handleChange}
          className="w-full border rounded-lg p-3"
          required
        >
          <option value="appetizers">Appetizers</option>
          <option value="main-course">Main Course</option>
          <option value="desserts">Desserts</option>
          <option value="beverages">Beverages</option>
          <option value="snacks">Snacks</option>
          <option value="chinese">Chinese</option>
          <option value="indian">Indian</option>
          <option value="continental">Continental</option>
        </select>

        <textarea
          name="description"
          value={food.description || ""}
          onChange={handleChange}
          placeholder="Description"
          className="w-full border rounded-lg p-3"
          rows={3}
        />

        {food.imageUrl && (
          <div className="flex justify-center">
            <img
              src={food.imageUrl}
              alt={food.name}
              className="w-32 h-32 object-cover rounded-lg shadow mb-2"
            />
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full border rounded-lg p-3"
        />

        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            name="isVeg"
            checked={food.isVeg}
            onChange={handleChange}
          />
          <span>Vegetarian</span>
        </label>

        <label className="flex items-center space-x-2">
          <input
            type="checkbox"
            name="isAvailable"
            checked={food.isAvailable}
            onChange={handleChange}
          />
          <span>Available</span>
        </label>

        <button
          type="submit"
          disabled={uploading}
          className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition"
        >
          {uploading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
