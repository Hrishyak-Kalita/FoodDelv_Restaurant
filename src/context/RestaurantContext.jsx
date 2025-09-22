import { createContext, useContext, useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";

const RestaurantContext = createContext();

export const RestaurantProvider = ({ children }) => {
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- Signup function ---
  const signup = async (name, email, password) => {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    // Always create restaurant doc with UID
    const restaurantData = {
      uid: user.uid,
      name,
      email,
      role: "restaurant",
      approved: false, // under verification by admin
      createdAt: new Date(),
      phone: "",
      ownerName: "",
      aadharURL: "",
      bankDetails: {}
    };

    await setDoc(doc(db, "restaurants", user.uid), restaurantData);

    setRestaurant(restaurantData);
  };

  // --- Login function ---
  const login = async (email, password) => {
    if (!email || !password) {
      throw new Error("Email and password are required");
    }

    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      const docRef = doc(db, "restaurants", user.uid);
      const userDoc = await getDoc(docRef);

      if (!userDoc.exists()) {
        // Auto-create a profile if missing
        const restaurantData = {
          uid: user.uid,
          email: user.email,
          name: "",
          role: "restaurant",
          approved: false,
          createdAt: new Date(),
          phone: "",
          ownerName: "",
          aadharURL: "",
          bankDetails: {}
        };
        await setDoc(docRef, restaurantData);
        setRestaurant(restaurantData);
      } else {
        setRestaurant({ uid: user.uid, ...userDoc.data() });
      }
    } catch (err) {
      console.error("Login error:", err.message);
      throw err;
    }
  };

  // --- Logout function ---
  const logout = async () => {
    await signOut(auth);
    setRestaurant(null);
  };

  // --- Auto-check auth state on app load ---
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const docRef = doc(db, "restaurants", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          setRestaurant({ uid: user.uid, ...docSnap.data() });
        } else {
          // Auto-create a restaurant profile if missing
          const restaurantData = {
            uid: user.uid,
            email: user.email,
            name: "",
            role: "restaurant",
            approved: false,
            createdAt: new Date(),
            phone: "",
            ownerName: "",
            aadharURL: "",
            bankDetails: {}
          };
          await setDoc(docRef, restaurantData);
          setRestaurant(restaurantData);
        }
      } else {
        setRestaurant(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return (
    <RestaurantContext.Provider
      value={{ restaurant, setRestaurant, signup, login, logout, loading }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

// Custom hook
export const useRestaurant = () => useContext(RestaurantContext);
