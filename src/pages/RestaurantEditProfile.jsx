import { useState, useEffect } from "react";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db, auth } from "../firebase";
import { useNavigate } from "react-router-dom";

export default function RestaurantEditProfile() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ownerName: "",
    phone: "",
    bankDetails: "",
    ownerAadharNumber: "",
    ownerAadharUrl: "",
    address: "",
  });
  const [aadharFile, setAadharFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Cloudinary configuration - replace with your actual values
  const CLOUDINARY_CLOUD_NAME = "dttau3ddh";
  const CLOUDINARY_UPLOAD_PRESET = "Aadhaar_preset";

  useEffect(() => {
    const fetchDetails = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const docRef = doc(db, "restaurants", user.uid);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        setForm({
          ownerName: snap.data().ownerName || "",
          phone: snap.data().phone || "",
          bankDetails: snap.data().bankDetails || "",
          ownerAadharNumber: snap.data().ownerAadharNumber || "",
          ownerAadharUrl: snap.data().ownerAadharUrl || "",
          address: snap.data().address || "",
        });
      }
      setLoading(false);
    };

    fetchDetails();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setAadharFile(e.target.files[0]);
  };

  // Function to upload file to Cloudinary
  const uploadToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
    formData.append("folder", "RestaurantAadhaar_Imgs"); // Optional: organize files in folders

    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        throw new Error("Failed to upload to Cloudinary");
      }

      const data = await response.json();
      return data.secure_url; // Return the secure URL of uploaded file
    } catch (error) {
      console.error("Cloudinary upload error:", error);
      throw error;
    }
  };

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      setUploading(true);

      // ✅ Validations
      const phoneRegex = /^[6-9]\d{9}$/;
      if (!phoneRegex.test(form.phone)) {
        alert(
          "Invalid phone number. Please enter a 10-digit Indian mobile number."
        );
        return;
      }

      const bankRegex = /^[0-9]{9,18}$/;
      if (!bankRegex.test(form.bankDetails)) {
        alert("Invalid bank account number. It should be 9-18 digits.");
        return;
      }

      const aadharRegex = /^\d{12}$/;
      if (!aadharRegex.test(form.ownerAadharNumber)) {
        alert("Invalid Aadhaar number. It must be exactly 12 digits.");
        return;
      }

      let aadharUrl = form.ownerAadharUrl;

      // ✅ Upload to Cloudinary if new file is selected
      if (aadharFile) {
        try {
          aadharUrl = await uploadToCloudinary(aadharFile);
        } catch (error) {
          alert("Failed to upload Aadhaar document. Please try again.");
          return;
        }
      }

      // ✅ Save profile to Firestore
      await updateDoc(doc(db, "restaurants", user.uid), {
        ownerName: form.ownerName,
        phone: form.phone,
        bankDetails: form.bankDetails,
        ownerAadharNumber: form.ownerAadharNumber,
        ownerAadharUrl: aadharUrl,
        address: form.address,
        approved: false, // reset approval on profile update
      });

      alert("Profile updated! Await admin approval.");
      navigate("/restaurant-dashboard"); // redirect back
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Failed to update profile. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="edit-profile-form">
      <h2>Edit Account Details</h2>
      <button
        className="close-btn"
        onClick={() => navigate("/restaurant-dashboard")}
      >
        ❌ Close
      </button>

      <div className="form-group">
        <label>Owner Name</label>
        <input
          type="text"
          name="ownerName"
          placeholder="Owner Name"
          value={form.ownerName}
          onChange={handleChange}
          required
        />
      </div>

      <input
        type="text"
        name="phone"
        placeholder="Phone Number"
        value={form.phone}
        onChange={handleChange}
        maxLength="10"
        required
      />

      <input
        type="text"
        name="bankDetails"
        placeholder="Bank Account Number"
        value={form.bankDetails}
        onChange={handleChange}
        required
      />

      <input
        type="text"
        name="ownerAadharNumber"
        placeholder="Aadhaar Number (12 digits)"
        value={form.ownerAadharNumber}
        onChange={handleChange}
        maxLength="12"
        required
      />

      <input
        type="text"
        name="address"
        placeholder="Restaurant Address"
        value={form.address}
        onChange={handleChange}
        required
      />

      <div>
        <label>Aadhaar Upload (PDF/Image):</label>
        <input
          type="file"
          accept="image/*,.pdf"
          onChange={handleFileChange}
          disabled={uploading}
        />
        {form.ownerAadharUrl && (
          <p>
            ✅ Aadhaar already uploaded –{" "}
            <a href={form.ownerAadharUrl} target="_blank" rel="noreferrer">
              View File
            </a>
          </p>
        )}
      </div>

      <button onClick={handleSave} disabled={uploading}>
        {uploading ? "Saving..." : "Save"}
      </button>
    </div>
  );
}
