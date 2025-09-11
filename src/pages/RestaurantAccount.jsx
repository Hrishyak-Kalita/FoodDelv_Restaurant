import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { auth, db } from "../firebase";
import { doc, getDoc } from "firebase/firestore";

export default function RestaurantAccount() {
    const navigate = useNavigate();

  const [account, setAccount] = useState(null);

  useEffect(() => {
    const fetchAccount = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const snap = await getDoc(doc(db, "restaurants", user.uid));
      if (snap.exists()) {
        setAccount(snap.data());
      }
    };
    fetchAccount();
  }, []);

  if (!account) return <p>Loading account...</p>;

  return (
    <div className="account-details">
      <div className="account-header">
        <h2>Restaurant Account Details</h2>
        <button
          className="close-btn"
          onClick={() => navigate("/restaurant-dashboard")}
        >
          ❌ Close
        </button>{" "}
      </div>
      <p>
        <b>Owner Name:</b> {account.ownerName}
      </p>
      <p>
        <b>Phone:</b> {account.phone}
      </p>
      <p>
        <b>Bank Details:</b> {account.bankDetails}
      </p>
      <p>
        <b>Aadhar:</b> {account.ownerAadharNumber}
      </p>
      <p>
        <b>Address:</b> {account.address}
      </p>
      <p>
        <b>Status:</b>{" "}
        {account.approved ? "✅ Approved" : "⏳ Pending Approval"}
      </p>

      {account.ownerAadharUrl && (
        <p>
          <a href={account.ownerAadharUrl} target="_blank" rel="noreferrer">
            View Aadhaar File
          </a>
        </p>
      )}
    </div>
  );
}
