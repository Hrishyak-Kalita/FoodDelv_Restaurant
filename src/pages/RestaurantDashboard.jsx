// import { useRestaurant } from "../contexts/RestaurantContext";
// import RestaurantEditProfile from "./RestaurantEditProfile";
// import { useState } from "react";

// function RestaurantDashboard() {
//   const { restaurant } = useRestaurant();
//   const [editing, setEditing] = useState(false);

//   if (!restaurant) return <p>Loading...</p>;

//   const isProfileComplete =
//     restaurant.phone && restaurant.ownerName && restaurant.bankDetails && restaurant.aadharUrl;

//   return (
//     <div className="dashboard-container">
//       {!restaurant.approved && !isProfileComplete && !editing && (
//         <div>
//           <p>Please complete your profile to get verified.</p>
//           {/* <button onClick={() => setEditing(true)}>Edit Profile</button> */}
//         </div>
//       )}

//       {!restaurant.approved && isProfileComplete && (
//         <p>Account under verification. Admin will approve it soon.</p>
//       )}

//       {editing && (
//         <RestaurantEditProfile
//           restaurant={restaurant}
//           onClose={() => setEditing(false)}
//         />
//       )}

//       {restaurant.approved && (
//         <div>
//           <p>Your account is verified!</p>
//            <li>
//               <Link to="/restaurant-orders">📦 My Orders</Link>
//             </li>
//             <li>
//               <Link to="/restaurant-add-food">➕ Add Food</Link>
//             </li>
//         </div>
//       )}
//     </div>
//   );
// }

// export default RestaurantDashboard;

import RestaurantNavbar from "../components/navbar/Navbar";
import { Outlet } from "react-router-dom";

export default function RestaurantDashboard() {
  return (
    <div>
      <RestaurantNavbar />
      <div className="dashboard-content">
        <Outlet /> {/* renders nested routes */}
      </div>
      
    </div>
  );
}
