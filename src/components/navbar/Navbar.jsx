import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../../firebase";
import { doc, getDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";

export default function Navbar() {
  const [userData, setUserData] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;
      const snap = await getDoc(doc(db, "restaurants", user.uid));
      if (snap.exists()) {
        setUserData(snap.data());
      }
    };
    fetchData();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <h2 className="logo">🍴 FoodDelivery - Restaurant</h2>

      <ul className="nav-links">
        

        <li
          className="account-dropdown"
          onClick={() => setDropdownOpen((prev) => !prev)}
          style={{ cursor: "pointer" }}
        >
          👤 Account ▾
          {dropdownOpen && (
            <ul className="dropdown-menu">
              <li>
                <Link to="/restaurant-dashboard/account">View Account</Link>
              </li>
              <li>
                <Link to="/restaurant-dashboard/edit-profile">Edit Profile</Link>
              </li>
              <li onClick={handleLogout}>Logout</li>
            </ul>
          )}
        </li>
        {userData?.approved && (
          <>
            <li>
              <Link to="/restaurant-dashboard/orders">📦 My Orders</Link>
            </li>
            <li>
              <Link to="/restaurant-dashboard/add-food">➕ Add Food</Link>
            </li>
          </>
        )}
      </ul>
    </nav>
  );
}
