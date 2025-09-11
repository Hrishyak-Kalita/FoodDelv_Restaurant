import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "../contexts/RestaurantContext";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { setDoc, doc, serverTimestamp } from "firebase/firestore";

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
    <div className="auth-container">
      <h2>Restaurant Signup</h2>
      <form onSubmit={handleSignup}>
        <input
          type="text"
          placeholder="Restaurant Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit">Sign Up</button>
      </form>
      <p>
        Already have an account?{" "}
        <button
          type="button"
          className="link-button"
          onClick={() => navigate("/login")}
        >
          Login
        </button>
      </p>
    </div>
  );
}

export default RestaurantSignup;
