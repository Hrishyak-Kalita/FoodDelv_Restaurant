import { useRestaurant } from "../context/RestaurantContext";

 function Home() {
  const { restaurant, loading } = useRestaurant();

  if (loading) {
    return <p className="text-center mt-6">Loading account...</p>;
  }

  if (!restaurant) {
    return <p className="text-center mt-6 text-red-500">No account found. Please log in.</p>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">
        Welcome, {restaurant.name || "Restaurant"}
      </h1>

      {!restaurant.approved ? (
        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-md">
          <h2 className="font-semibold mb-2">
            Complete your account to get verified
          </h2>
          <ul className="list-disc ml-6">
            <li>Upload restaurant logo and cover photo</li>
            <li>Fill in address and contact details</li>
            <li>Set your working hours and menu</li>
          </ul>
        </div>
      ) : (
        <p className="text-green-600 font-medium">
          Your account is verified! You can now add food and receive orders.
        </p>
      )}
    </div>
  );
}

export default Home;
