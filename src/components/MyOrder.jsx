import { useEffect, useState } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [approved, setApproved] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      // 1. Check restaurant approval status
      const restSnap = await getDoc(doc(db, "restaurants", user.uid));
      if (restSnap.exists()) {
        setApproved(restSnap.data().approved ?? false);
      } else {
        setApproved(false);
      }

      // 2. Fetch all past orders (history is allowed)
      const q = query(
        collection(db, "orders"),
        where("restaurantId", "==", user.uid)
      );
      const snap = await getDocs(q);

      const data = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setOrders(data);
      setLoading(false);
    };

    fetchData();
  }, []);

  const filteredOrders =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  

  return (
    <div className="relative">
      {/* Approval warning */}
      {!approved && (
        <div className="bg-yellow-100 border border-yellow-300 text-yellow-800 px-4 py-3 rounded-lg text-center mb-4">
          ⚠️ Your account is under verification. You cannot receive new orders,
          but you can still view your past orders.
        </div>
      )}

      {/* Fixed Header */}
      <div className="sticky top-0 bg-white z-10 shadow-md p-4 flex justify-between items-center">
        <h2 className="text-xl font-bold text-gray-800">📦 My Orders</h2>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border rounded-lg px-3 py-2 focus:ring focus:ring-blue-200"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders List */}
      <div className="p-4 space-y-4">
        {filteredOrders.length === 0 ? (
          <p className="text-gray-500 text-center mt-6">No orders found.</p>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className="border rounded-lg p-4 shadow-sm bg-gray-50"
            >
              <p>
                <span className="font-semibold">Order ID:</span> {order.id}
              </p>
              <p>
                <span className="font-semibold">Status:</span> {order.status}
              </p>
              <p>
                <span className="font-semibold">Customer:</span>{" "}
                {order.customerName}
              </p>
              <p>
                <span className="font-semibold">Total:</span> ₹
                {order.totalAmount}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
