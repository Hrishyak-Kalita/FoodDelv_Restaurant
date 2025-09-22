import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "../context/RestaurantContext";
import { auth, db } from "../firebase";

function RestaurantSignup() {
  const navigate = useNavigate();
  const { login } = useRestaurant(); // from RestaurantContext
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      // Create auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Save restaurant data in "restaurants" collection
      await setDoc(doc(db, "restaurants", user.uid), {
        uid: user.uid,
        name,
        email,
        role: "restaurant",
        approved: false, // requires admin approval
        createdAt: serverTimestamp(),
        phone: "",
        ownerName: "",
        aadharURL: "",
        bankDetails: {}
      });

      // Auto login after signup
      await login(email, password);

      // Redirect to dashboard
      navigate("/restaurant-dashboard");
    } catch (err) {
      alert("Failed to signup: " + err.message);
    }
  };

  return (
   <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
  <div className="w-full max-w-md bg-white rounded-lg shadow-lg p-6 sm:p-8">
    <h2 className="text-2xl sm:text-3xl font-bold mb-6 text-center text-gray-800">Restaurant Signup</h2>
    
    <form onSubmit={handleSignup} className="space-y-4">
      <input
        type="text"
        placeholder="Restaurant Name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <button
        type="submit"
        className="w-full bg-green-500 text-white py-2 rounded-lg hover:bg-green-600 transition"
      >
        Sign Up
      </button>
    </form>

    <p className="text-center text-gray-600 mt-4 text-sm sm:text-base">
      Already have an account?{" "}
      <button
        type="button"
        className="text-blue-500 hover:underline"
        onClick={() => navigate("/login")}
      >
        Login
      </button>
    </p>
  </div>
</div>

  );
}

export default RestaurantSignup;
