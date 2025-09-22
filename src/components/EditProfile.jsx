import { useEffect, useState } from "react";
import { useRestaurant } from "../context/RestaurantContext";
import { db } from "../firebase";
import { doc, updateDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function EditProfile() {
  const { restaurant, setRestaurant } = useRestaurant();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    ownerName: "",
    logoUrl: "",
    aadharURL: "",
    fssaiURL: "",
    address: "",
    city: "",
    pin: "",
    bankDetails: {},
  });
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [aadhaarFile, setAadhaarFile] = useState(null);
  const [fssaiFile, setFssaiFile] = useState(null);
  const navigate = useNavigate();


  // Cloudinary config from env
  const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const CLOUDINARY_UPLOAD_PRESET = import.meta.env
    .VITE_CLOUDINARY_UPLOAD_PRESET;

  useEffect(() => {
    if (restaurant) {
      setForm({
        name: restaurant.name || "",
        phone: restaurant.phone || "",
        ownerName: restaurant.ownerName || "",
        logoUrl: restaurant.logoUrl || "",
        aadharURL: restaurant.aadharURL || "",
        fssaiURL: restaurant.fssaiURL || "",
        address: restaurant.address || "",
        city: restaurant.city || "",
        pin: restaurant.pin || "",
        bankDetails: restaurant.bankDetails || {},
      });
    }
  }, [restaurant]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e, type) => {
    if (!e.target.files[0]) return;
    if (type === "logo") setLogoFile(e.target.files[0]);
    else if (type === "aadhaar") setAadhaarFile(e.target.files[0]);
    else if (type === "fssai") setFssaiFile(e.target.files[0]);
  };

  const uploadToCloudinary = async (file, folder) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", folder);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: formData }
    );

    if (!res.ok) throw new Error("Image upload failed");
    const data = await res.json();
    return data.secure_url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!restaurant) return;

    // Validate phone number (Indian)
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) {
      alert(
        "Please enter a valid 10-digit Indian mobile number starting with 6-9."
      );
      return;
    }

    // Validate address (basic check for pin code and city)
    if (form.pin && !/^\d{6}$/.test(form.pin)) {
      alert("Please enter a valid 6-digit Indian PIN code.");
      return;
    }
    if (!form.city || form.city.trim().length === 0) {
      alert("Please enter a valid city.");
      return;
    }

    setLoading(true);
    try {
      const updatedData = { ...form };

      // Upload files if any
      if (logoFile)
        updatedData.logoUrl = await uploadToCloudinary(
          logoFile,
          "RestaurantLogo"
        );
      if (aadhaarFile)
        updatedData.aadharURL = await uploadToCloudinary(
          aadhaarFile,
          "RestaurantAadhaarImgs"
        );
      if (fssaiFile)
        updatedData.fssaiURL = await uploadToCloudinary(
          fssaiFile,
          "RestaurantFSSAIImgs"
        );

      // Update Firestore
      await updateDoc(doc(db, "restaurants", restaurant.uid), updatedData);

      // Update local context
      setRestaurant((prev) => ({ ...prev, ...updatedData }));
      alert("Profile updated successfully!");
      setLogoFile(null);
      setAadhaarFile(null);
      setFssaiFile(null);
      navigate("/restaurant-dashboard/account"); 
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  if (!restaurant) return <p className="text-center mt-6">Loading...</p>;

  // Disable form if approved
  const isDisabled = restaurant.approved;

  return (
    <div className="max-w-3xl mx-auto mt-6 p-6 bg-white rounded-xl shadow-md">
      <h2 className="text-2xl font-bold mb-4 text-center">Edit Profile</h2>

      {isDisabled && (
        <p className="text-center text-green-600 mb-4">
          Your account is approved. Profile editing is disabled.
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          value={form.name}
          onChange={handleChange}
          placeholder="Restaurant Name"
          className="w-full border rounded-lg p-3"
          disabled={isDisabled}
        />
        <input
          type="text"
          name="ownerName"
          value={form.ownerName}
          onChange={handleChange}
          placeholder="Owner Name"
          className="w-full border rounded-lg p-3"
          disabled={isDisabled}
        />
        <input
          type="number"
          name="phone"
          value={form.phone}
          onChange={handleChange}
          placeholder="Phone"
          className="w-full border rounded-lg p-3"
          disabled={isDisabled}
        />
        <input
          type="text"
          name="address"
          value={form.address}
          onChange={handleChange}
          placeholder="Street / Area"
          className="w-full border rounded-lg p-3"
          disabled={isDisabled}
        />
        <div className="grid grid-cols-2 gap-4">
          <input
            type="text"
            name="city"
            value={form.city}
            onChange={handleChange}
            placeholder="City"
            className="border rounded-lg p-3"
            disabled={isDisabled}
          />
          <input
            type="number"
            name="pin"
            value={form.pin}
            onChange={handleChange}
            placeholder="Pin Code"
            className="border rounded-lg p-3"
            disabled={isDisabled}
          />
        </div>

        {/* File uploads */}
        <div>
          <label className="block mb-1">Logo</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "logo")}
            disabled={isDisabled}
            className="w-full border rounded-lg p-2"
          />
          {form.logoUrl && (
            <img
              src={form.logoUrl}
              alt="Logo"
              className="w-24 h-24 mt-2 object-cover rounded"
            />
          )}
        </div>

        <div>
          <label className="block mb-1">Aadhaar</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "aadhaar")}
            disabled={isDisabled}
            className="w-full border rounded-lg p-2"
          />
          {form.aadharURL && (
            <img
              src={form.aadharURL}
              alt="Aadhaar"
              className="w-24 h-24 mt-2 object-cover rounded"
            />
          )}
        </div>

        <div>
          <label className="block mb-1">FSSAI</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "fssai")}
            disabled={isDisabled}
            className="w-full border rounded-lg p-2"
          />
          {form.fssaiURL && (
            <img
              src={form.fssaiURL}
              alt="FSSAI"
              className="w-24 h-24 mt-2 object-cover rounded"
            />
          )}
        </div>

        <button
          type="submit"
          className={`w-full py-3 rounded-lg font-semibold text-white ${
            isDisabled
              ? "bg-gray-400 cursor-not-allowed"
              : "bg-green-600 hover:bg-green-700"
          }`}
          disabled={loading || isDisabled}
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
}
