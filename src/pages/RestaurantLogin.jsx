import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRestaurant } from "../contexts/RestaurantContext";

function RestaurantLogin() {
  const { login } = useRestaurant();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(""); // reset previous error
    try {
      await login(email.trim(), password);
      navigate("/restaurant-dashboard");
    } catch (err) {
      // Firebase auth errors
      if (err.code === "auth/user-not-found") {
        setError("No restaurant account found with this email. Please sign up first.");
      } else if (err.code === "auth/wrong-password") {
        setError("Incorrect password. Please try again.");
      } else if (err.code === "auth/invalid-email") {
        setError("Invalid email format.");
      } else {
        setError("Failed to login. Please try again."); // fallback
      }
    }
  };

  return (
    <div className="auth-container">
      <h2>Restaurant Login</h2>
      <form onSubmit={handleLogin}>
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
        <button type="submit">Login</button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>
        Don’t have an account?{" "}
        <button
          type="button"
          className="link-button"
          onClick={() => navigate("/signup")}
        >
          Sign Up
        </button>
      </p>
    </div>
  );
}

export default RestaurantLogin;
