import { useRestaurant } from "../contexts/RestaurantContext";
import { useNavigate } from "react-router-dom";
import "../Styles/RestaurantHome.css";
function Home() {
  const { restaurant } = useRestaurant();
  const navigate = useNavigate();

  // If already logged in, redirect to dashboard
  if (restaurant) {
    navigate("/restaurant-dashboard");
    return null;
  }

  return (
    <div className="home">
      <h1>Welcome to Foodie Partner</h1>
      <p>Join as a restaurant and start serving your customers online.</p>
      <div className="btn-box">
        <button onClick={() => navigate("/login")}>Login</button>
        <button onClick={() => navigate("/signup")}>Signup</button>
      </div>
    </div>
  );
}

export default Home;
