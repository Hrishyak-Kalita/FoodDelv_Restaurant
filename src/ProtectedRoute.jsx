import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { RestaurantContext } from "./contexts/RestaurantContext";

function ProtectedRoute({ children }) {
  const { restaurant, loading } = useContext(RestaurantContext);

  if (loading) return <p>Loading...</p>;

  if (!restaurant) return <Navigate to="/login" />;

  if (restaurant.role !== "restaurant") return <Navigate to="/" />;

  return children;
}

export default ProtectedRoute;
