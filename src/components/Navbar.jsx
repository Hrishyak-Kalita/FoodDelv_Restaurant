import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { useRestaurant } from "../context/RestaurantContext";
import {
  Menu,
  X,
  Home,
  PlusCircle,
  List,
  ShoppingBag,
  User,
  LogIn,
  UserPlus,
  LogOut,
} from "lucide-react";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { restaurant } = useRestaurant();
  const isLoggedIn = !!restaurant;

  const handleLogout = async () => {
    await signOut(auth);
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md fixed top-0 left-0 w-full z-50">
      <div className="flex items-center justify-between px-6 py-3">
        {/* Logo */}
        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
          🍴 Foodie Partner
        </h1>

        {/* Hamburger button */}
        <button
          className="lg:hidden text-gray-700"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>

        {/* Desktop Menu */}
        <ul className="hidden lg:flex items-center gap-8 font-medium text-gray-700">
          {isLoggedIn ? (
            <>
              <li>
                <Link to="/restaurant-dashboard" className="hover:text-blue-600 flex items-center gap-1">
                  <Home size={18} /> Home
                </Link>
              </li>
              <li>
                <Link to="/restaurant-dashboard/add-food" className="hover:text-blue-600 flex items-center gap-1">
                  <PlusCircle size={18} /> Add Food
                </Link>
              </li>
              <li>
                <Link to="/restaurant-dashboard/orders" className="hover:text-blue-600 flex items-center gap-1">
                  <ShoppingBag size={18} /> Orders
                </Link>
              </li>
              <li>
                <Link to="/restaurant-dashboard/account" className="hover:text-blue-600 flex items-center gap-1">
                  <User size={18} /> Account
                </Link>
              </li>
              <li>
                <button onClick={handleLogout} className="hover:text-red-600 flex items-center gap-1">
                  <LogOut size={18} /> Logout
                </button>
              </li>
            </>
          ) : (
            <>
              <li>
                <Link to="/login" className="hover:text-blue-600 flex items-center gap-1">
                  <LogIn size={18} /> Login
                </Link>
              </li>
              <li>
                <Link to="/signup" className="hover:text-blue-600 flex items-center gap-1">
                  <UserPlus size={18} /> Sign Up
                </Link>
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Mobile Sidebar */}
      {isOpen && (
        <div className="lg:hidden bg-white shadow-md border-t px-6 py-4 space-y-4">
          {isLoggedIn ? (
            <>
              <Link to="/" className="flex items-center gap-2 hover:text-blue-600" onClick={() => setIsOpen(false)}>
                <Home size={18} /> Home
              </Link>
              <Link to="/restaurant-dashboard/add-food" className="flex items-center gap-2 hover:text-blue-600" onClick={() => setIsOpen(false)}>
                <PlusCircle size={18} /> Add Food
              </Link>
              <Link to="/restaurant-dashboard/orders" className="flex items-center gap-2 hover:text-blue-600" onClick={() => setIsOpen(false)}>
                <ShoppingBag size={18} /> Orders
              </Link>
              <Link to="/restaurant-dashboard/account" className="flex items-center gap-2 hover:text-blue-600" onClick={() => setIsOpen(false)}>
                <User size={18} /> Account
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-2 text-red-600">
                <LogOut size={18} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="flex items-center gap-2 hover:text-blue-600" onClick={() => setIsOpen(false)}>
                <LogIn size={18} /> Login
              </Link>
              <Link to="/signup" className="flex items-center gap-2 hover:text-blue-600" onClick={() => setIsOpen(false)}>
                <UserPlus size={18} /> Sign Up
              </Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
