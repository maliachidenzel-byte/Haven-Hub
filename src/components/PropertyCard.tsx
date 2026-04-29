import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, BedDouble, Bath, SquareUser } from 'lucide-react';
import { Property } from '../types';

const PropertyCard: React.FC<{ property: Property, onHover?: (id: string | null) => void, isHovered?: boolean }> = ({ property, onHover, isHovered }) => {
  return (
    <Link 
      to={`/property/${property.id}`}
      onMouseEnter={() => onHover && onHover(property.id || null)}
      onMouseLeave={() => onHover && onHover(null)}
      className={`group block bg-gray-900 rounded-2xl shadow-sm border border-gray-800 overflow-hidden hover:shadow-xl transition-all duration-300 ${isHovered ? 'ring-2 ring-indigo-500 scale-[1.02]' : ''}`}
    >
      <div className="relative h-48 overflow-hidden bg-gray-800">
        <img 
          src={property.images?.[0] || 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80'} 
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute top-3 right-3 bg-gray-950/90 backdrop-blur-sm px-2 py-1 rounded-md text-sm font-bold text-gray-50 shadow-sm">
          ${property.price}/mo
        </div>
        <div className="absolute top-3 left-3 bg-indigo-600/90 backdrop-blur-sm px-2 py-1 rounded-md text-xs font-semibold text-white uppercase tracking-wider shadow-sm">
          {property.type}
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-lg text-gray-50 truncate mb-1">{property.title}</h3>
        <p className="flex items-center text-gray-400 text-sm mb-3">
          <MapPin className="w-3.5 h-3.5 mr-1" />
          <span className="truncate">{property.address}</span>
        </p>
        <div className="flex items-center gap-4 text-gray-300 text-sm">
          <div className="flex items-center gap-1.5"><BedDouble className="w-4 h-4 text-gray-500" /> {property.bedrooms}</div>
          <div className="flex items-center gap-1.5"><Bath className="w-4 h-4 text-gray-500" /> {property.bathrooms}</div>
          <div className="flex items-center gap-1.5 ml-auto"><SquareUser className="w-4 h-4 text-gray-500" /> {property.size} sqft</div>
        </div>
      </div>
    </Link>
  );
}

export default PropertyCard;
