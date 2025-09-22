import RestaurantNavbar from "../components/Navbar";
import { Outlet } from "react-router-dom";

export default function RestaurantDashboard() {
  return (
    <div>
      <RestaurantNavbar />
      <div className="dashboard-content pt-10 px-4">
        <Outlet /> {/* renders nested routes */}
      </div>
    </div>
  );
}
