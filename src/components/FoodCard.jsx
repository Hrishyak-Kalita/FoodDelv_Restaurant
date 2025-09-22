import { Edit, Trash2 } from "lucide-react";

export default function FoodCard({ food, onEdit, onDelete }) {
  return (
    <div className="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col">
      {/* Food Image */}
      <div className="h-40 w-full overflow-hidden">
        <img
          src={food.imageUrl || "https://via.placeholder.com/300"}
          alt={food.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
      </div>

      {/* Food Details */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-1">
          {food.name}
        </h3>
        <p className="text-sm text-gray-600 line-clamp-2 flex-grow">
          {food.description}
        </p>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-lg font-semibold text-green-600">
            ₹{food.price}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              food.available ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
            }`}
          >
            {food.available ? "Available" : "Unavailable"}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center border-t px-4 py-2 bg-gray-50">
        <button
          onClick={() => onEdit(food)}
          className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium"
        >
          <Edit size={16} /> Edit
        </button>
        <button
          onClick={() => onDelete(food.id)}
          className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm font-medium"
        >
          <Trash2 size={16} /> Delete
        </button>
      </div>
    </div>
  );
}
