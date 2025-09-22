// App.jsx
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/RestaurantHome";
import Login from "./pages/RestaurantLogin";
import Signup from "./pages/RestaurantSignup";
import RestaurantDashboard from "./pages/RestaurantDashboard";
import RestaurantAccount from "./pages/RestaurantAccount";
import RestaurantEditProfile from "./pages/RestaurantEditProfile";
import RestaurantOrders from "./components/MyOrder";
import RestaurantAddFood from "./components/AddFood";
import MyFoods from "./components/MyFoods";
import EditFood from "./components/EditFood";
import EditProfile from "./components/EditProfile";

function App() {
  return (
    <>
      <RestaurantDashboard />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/restaurant-dashboard" element={<RestaurantDashboard />} />
        <Route
          path="/restaurant-dashboard/account"
          element={<RestaurantAccount />}
        />
        <Route path="/restaurant-dashboard/my-foods" element={<MyFoods />} />
        <Route
          path="/restaurant-dashboard/edit-profile"
          element={<EditProfile />}
        />
        <Route
          path="/restaurant-dashboard/orders"
          element={<RestaurantOrders />}
        />
        <Route
          path="/restaurant-dashboard/add-food"
          element={<RestaurantAddFood />}
        />{" "}
        <Route
          path="/restaurant-dashboard/edit-food/:foodId"
          element={<EditFood />}
        />
        <Route
          path="/restaurant-dashboard/edit-profile"
          element={<EditProfile />}
        />
      </Routes>
    </>
  );
}

export default App;
