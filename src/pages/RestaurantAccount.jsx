import { useRestaurant } from "../context/RestaurantContext";
import { useNavigate } from "react-router-dom";
import BackButton from "../components/BackButton";

export default function RestaurantAccount() {
  const { restaurant } = useRestaurant();
  const navigate = useNavigate();

  if (!restaurant)
    return <p className="text-center mt-10">Loading account...</p>;

  const isApproved = restaurant.approved;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Top Info Section */}
      <BackButton className="items-right" />
      <div className="bg-white rounded-2xl shadow-md p-6 flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-6">
        {/* Logo */}
        <div className="w-32 h-32 flex-shrink-0">
          {restaurant.logoUrl ? (
            <img
              src={restaurant.logoUrl}
              alt={restaurant.name}
              className="w-full h-full object-cover rounded-xl shadow"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 flex items-center justify-center rounded-xl text-gray-500">
              No Logo
            </div>
          )}
        </div>

        {/* Main Info */}
        <div className="flex-1 flex flex-col">
          <h2 className="text-2xl font-bold">
            {restaurant.name || "Unnamed Restaurant"}
          </h2>
          <p className="text-gray-600">{restaurant.email}</p>

          {/* Verified Badge */}
          <div className="mt-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${
                isApproved
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {isApproved ? "Verified Restaurant" : "Pending Verification"}
            </span>
          </div>

          {/* Details Grid */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: "Owner", value: restaurant.ownerName },
              { label: "Phone", value: restaurant.phone },
              { label: "City", value: restaurant.city },
              { label: "PIN", value: restaurant.pin },
              { label: "Address", value: restaurant.address },
            ].map((item) => (
              <div key={item.label} className="flex flex-col">
                <span className="text-gray-500 text-sm font-medium">
                  {item.label}
                </span>
                <span className="text-gray-800">
                  {item.value || "Not Provided"}
                </span>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-4 flex flex-wrap gap-3">
            {!isApproved && (
              <button
                onClick={() => navigate("/restaurant-dashboard/edit-profile")}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
              >
                Complete Profile
              </button>
            )}
            <button
              onClick={() => navigate("/restaurant-dashboard/my-foods")}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition"
            >
              My Foods
            </button>
            <button
              onClick={() => navigate("/restaurant-dashboard/orders")}
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition"
            >
              My Orders
            </button>
          </div>
        </div>
      </div>

      {/* Documents Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Aadhaar */}
        <div className="bg-white p-4 rounded-2xl shadow-md flex flex-col items-center">
          <h3 className="font-semibold mb-2">Aadhaar</h3>
          {restaurant.aadharURL ? (
            <img
              src={restaurant.aadharURL}
              alt="Aadhaar"
              className="w-40 h-28 object-cover rounded-lg"
            />
          ) : (
            <p className="text-gray-400 text-sm">Not uploaded</p>
          )}
        </div>

        {/* FSSAI */}
        <div className="bg-white p-4 rounded-2xl shadow-md flex flex-col items-center">
          <h3 className="font-semibold mb-2">FSSAI</h3>
          {restaurant.fssaiURL ? (
            <img
              src={restaurant.fssaiURL}
              alt="FSSAI"
              className="w-40 h-28 object-cover rounded-lg"
            />
          ) : (
            <p className="text-gray-400 text-sm">Not uploaded</p>
          )}
        </div>
      </div>
    </div>
  );
}
