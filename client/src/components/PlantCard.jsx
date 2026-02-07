import { Link } from 'react-router-dom';

export default function PlantCard({ plant }) {
  return (
    <Link to={`/plants/${plant.id}`} className="card group">
      <div className="h-40 bg-gradient-to-br from-leaf-100 to-leaf-200 flex items-center justify-center">
        <span className="text-6xl opacity-60 group-hover:scale-110 transition-transform duration-300">
          &#127807;
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display text-lg font-semibold text-gray-900 group-hover:text-leaf-700 transition-colors">
          {plant.common_name}
        </h3>
        <p className="text-sm text-gray-500 italic mt-0.5">{plant.scientific_name}</p>
        <p className="text-xs text-bark-600 mt-1">{plant.family}</p>
        {plant.hindi_name && (
          <p className="text-xs text-gray-400 mt-1">Hindi: {plant.hindi_name}</p>
        )}
        <div className="mt-3 flex items-center text-xs text-leaf-700 font-medium">
          View details
          <svg className="w-3.5 h-3.5 ml-1 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}
