import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Property } from '../types';
import { useEffect, useState } from 'react';

// Fix for default marker icons in react-leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom icon for hovered items
const hoveredIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-violet.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Default icon
const defaultIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function InteractiveMap({ 
  properties, 
  hoveredPropertyId 
}: { 
  properties: Property[], 
  hoveredPropertyId: string | null 
}) {
  const defaultCenter: [number, number] = [51.505, -0.09]; // London by default
  const center = properties.length > 0 ? [properties[0].lat, properties[0].lng] as [number, number] : defaultCenter;

  return (
    <MapContainer center={center} zoom={13} scrollWheelZoom={true} className="w-full h-full rounded-2xl shadow-inner z-0 border border-gray-200">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      {properties.map(prop => (
        <Marker 
          key={prop.id} 
          position={[prop.lat, prop.lng]}
          icon={hoveredPropertyId === prop.id ? hoveredIcon : defaultIcon}
          zIndexOffset={hoveredPropertyId === prop.id ? 1000 : 0}
        >
          <Popup className="rounded-xl overflow-hidden">
             <div className="font-sans">
                <img src={prop.images?.[0]} alt={prop.title} className="w-full h-24 object-cover -mx-4 -mt-4 mb-2 rounded-t-lg" />
                <strong className="text-gray-900 block truncate">{prop.title}</strong>
                <span className="text-indigo-600 font-bold">${prop.price}</span>
             </div>
          </Popup>
        </Marker>
      ))}
      <MapRecenter center={center} />
    </MapContainer>
  );
}
