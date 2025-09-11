// App.jsx
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/navbar/Navbar";
import Home from "./pages/RestaurantHome";
import Login from "./pages/RestaurantLogin";
import Signup from "./pages/RestaurantSignup";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import RestaurantAccount from "./pages/RestaurantAccount";
import RestaurantEditProfile from "./pages/RestaurantEditProfile";
import RestaurantOrders from "./components/MyOrder";
import RestaurantAddFood from "./components/AddFood";
function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
        <Route
          path="/restaurant-dashboard/account"
          element={<RestaurantAccount />}
        />
        <Route
          path="/restaurant-dashboard/edit-profile"
          element={<RestaurantEditProfile />}
        />
        <Route
          path="/restaurant-dashboard/orders"
          element={<RestaurantOrders />}
        />
        <Route
          path="/restaurant-dashboard/add-food"
          element={<RestaurantAddFood />}
        />{" "}
      </Routes>
    </>
  );
}

export default App;
