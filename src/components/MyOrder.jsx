import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, doc, updateDoc, getDoc } from "firebase/firestore";
import { db, auth } from "../firebase";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [expandedOrder, setExpandedOrder] = useState(null);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Listen to restaurant's orders
    const ordersQuery = query(
      collection(db, "orders"),
      where("restaurantId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(ordersQuery, async (snapshot) => {
      const ordersData = [];
      
      for (const docSnap of snapshot.docs) {
        const orderData = { id: docSnap.id, ...docSnap.data() };
        
        // Fetch customer details
        try {
          const customerDoc = await getDoc(doc(db, "users", orderData.customerId));
          if (customerDoc.exists()) {
            orderData.customerInfo = customerDoc.data();
          }
        } catch (error) {
          console.error("Error fetching customer info:", error);
          orderData.customerInfo = { name: "Unknown Customer" };
        }
        
        ordersData.push(orderData);
      }
      
      // Sort by creation date (newest first)
      ordersData.sort((a, b) => {
        const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
        const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
        return dateB - dateA;
      });
      
      setOrders(ordersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateDoc(doc(db, "orders", orderId), {
        status: newStatus,
        updatedAt: new Date(),
        ...(newStatus === "confirmed" && { confirmedAt: new Date() }),
        ...(newStatus === "preparing" && { preparingAt: new Date() }),
        ...(newStatus === "ready" && { readyAt: new Date() }),
        ...(newStatus === "delivered" && { deliveredAt: new Date() }),
        ...(newStatus === "cancelled" && { cancelledAt: new Date() })
      });
      
      alert(`Order status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update order status. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "#ffa500",
      confirmed: "#4caf50",
      preparing: "#2196f3",
      ready: "#9c27b0",
      delivered: "#4caf50",
      cancelled: "#f44336"
    };
    return colors[status] || "#666";
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return "N/A";
    
    let date;
    if (timestamp.toDate) {
      date = timestamp.toDate();
    } else {
      date = new Date(timestamp);
    }
    
    return date.toLocaleDateString() + " " + date.toLocaleTimeString();
  };

  const filteredOrders = orders.filter(order => {
    if (filterStatus === "all") return true;
    return order.status === filterStatus;
  });

  const getOrderTotal = (items) => {
    return items.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (loading) {
    return <div className="loading">Loading orders...</div>;
  }

  return (
    <div className="my-orders-container">
      <div className="orders-header">
        <h2>My Orders ({orders.length})</h2>
        
        <div className="order-filters">
          <label>Filter by Status:</label>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="ready">Ready</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      <div className="orders-stats">
        <div className="stat-item">
          <span className="count">{orders.filter(o => o.status === 'pending').length}</span>
          <span className="label">Pending</span>
        </div>
        <div className="stat-item">
          <span className="count">{orders.filter(o => o.status === 'confirmed').length}</span>
          <span className="label">Confirmed</span>
        </div>
        <div className="stat-item">
          <span className="count">{orders.filter(o => o.status === 'preparing').length}</span>
          <span className="label">Preparing</span>
        </div>
        <div className="stat-item">
          <span className="count">{orders.filter(o => o.status === 'ready').length}</span>
          <span className="label">Ready</span>
        </div>
        <div className="stat-item">
          <span className="count">{orders.filter(o => o.status === 'delivered').length}</span>
          <span className="label">Delivered</span>
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="empty-orders">
          <h3>No orders found</h3>
          <p>
            {filterStatus === "all" 
              ? "You haven't received any orders yet." 
              : `No ${filterStatus} orders found.`}
          </p>
        </div>
      ) : (
        <div className="orders-list">
          {filteredOrders.map(order => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div className="order-id">
                  <strong>Order #{order.id.slice(-6).toUpperCase()}</strong>
                </div>
                <div 
                  className="order-status"
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {order.status.toUpperCase()}
                </div>
              </div>

              <div className="order-info">
                <div className="customer-info">
                  <h4>Customer Details</h4>
                  <p><strong>Name:</strong> {order.customerInfo?.name || "Unknown"}</p>
                  <p><strong>Phone:</strong> {order.customerInfo?.phone || "N/A"}</p>
                  {order.deliveryAddress && (
                    <p><strong>Address:</strong> {order.deliveryAddress}</p>
                  )}
                </div>

                <div className="order-timing">
                  <p><strong>Ordered:</strong> {formatDate(order.createdAt)}</p>
                  {order.requestedDeliveryTime && (
                    <p><strong>Requested Time:</strong> {order.requestedDeliveryTime}</p>
                  )}
                </div>
              </div>

              <div className="order-items">
                <h4>
                  Order Items ({order.items.length})
                  <button 
                    className="expand-btn"
                    onClick={() => setExpandedOrder(
                      expandedOrder === order.id ? null : order.id
                    )}
                  >
                    {expandedOrder === order.id ? "Hide Details" : "Show Details"}
                  </button>
                </h4>
                
                {expandedOrder === order.id && (
                  <div className="items-list">
                    {order.items.map((item, index) => (
                      <div key={index} className="order-item">
                        <div className="item-info">
                          <span className="item-name">{item.name}</span>
                          {item.isVeg !== undefined && (
                            <span className={item.isVeg ? "veg-badge" : "non-veg-badge"}>
                              {item.isVeg ? "🟢" : "🔴"}
                            </span>
                          )}
                        </div>
                        <div className="item-details">
                          <span>Qty: {item.quantity}</span>
                          <span>₹{item.price} each</span>
                          <span><strong>₹{item.price * item.quantity}</strong></span>
                        </div>
                        {item.specialInstructions && (
                          <div className="special-instructions">
                            <small><em>Note: {item.specialInstructions}</em></small>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="order-total">
                <h3>Total: ₹{getOrderTotal(order.items)}</h3>
                {order.deliveryFee && (
                  <p>Delivery Fee: ₹{order.deliveryFee}</p>
                )}
              </div>

              {order.specialInstructions && (
                <div className="order-notes">
                  <h4>Special Instructions:</h4>
                  <p>{order.specialInstructions}</p>
                </div>
              )}

              {/* ✅ Completed Actions */}
              <div className="order-actions">
                {order.status === "pending" && (
                  <>
                    <button 
                      onClick={() => updateOrderStatus(order.id, "confirmed")}
                      className="confirm-btn"
                    >
                      Confirm Order
                    </button>
                    <button 
                      onClick={() => updateOrderStatus(order.id, "cancelled")}
                      className="cancel-btn"
                    >
                      Cancel Order
                    </button>
                  </>
                )}

                {order.status === "confirmed" && (
                  <button 
                    onClick={() => updateOrderStatus(order.id, "preparing")}
                    className="preparing-btn"
                  >
                    Start Preparing
                  </button>
                )}

                {order.status === "preparing" && (
                  <button 
                    onClick={() => updateOrderStatus(order.id, "ready")}
                    className="ready-btn"
                  >
                    Mark as Ready
                  </button>
                )}

                {order.status === "ready" && (
                  <button 
                    onClick={() => updateOrderStatus(order.id, "delivered")}
                    className="delivered-btn"
                  >
                    Mark as Delivered
                  </button>
                )}

                {order.status === "delivered" && (
                  <span className="delivered-label">✅ Delivered</span>
                )}

                {order.status === "cancelled" && (
                  <span className="cancelled-label">❌ Cancelled</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
