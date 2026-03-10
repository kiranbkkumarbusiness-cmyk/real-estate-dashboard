"use client";

import { useEffect, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Property } from "@/types";
import { formatHandover } from "@/lib/utils";
import MarkerClusterGroup from 'react-leaflet-cluster';

// Function to return custom marker icons based on property type
const getIconForType = (type: string) => {
  const t = type.toLowerCase();
  
  if (t.includes('plot')) {
    return L.icon({
      iconUrl: "https://therealtyengineers.com/icons/plot.webp",
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -35],
    });
  }
  
  if (t.includes('villa') || t.includes('villament')) {
    return L.icon({
      iconUrl: "https://therealtyengineers.com/icons/villa.webp",
      iconSize: [40, 40],
      iconAnchor: [20, 40],
      popupAnchor: [0, -35],
    });
  }

  // Default to apartment
  return L.icon({
    iconUrl: "https://therealtyengineers.com/icons/apartment.webp",
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -35],
  });
};

export default function Map({ 
  properties, 
  selectedPropertyId, 
  onPropertySelect 
}: { 
  properties: Property[];
  selectedPropertyId?: string | null;
  onPropertySelect?: (id: string) => void;
}) {
  const center: [number, number] = properties.length > 0
    ? [properties[0].lat, properties[0].lng]
    : [28.459, 77.420];

  const markerRefs = useRef<{[key: string]: L.Marker | null}>({});

  return (
    <MapContainer center={center} zoom={13} className="w-full h-full z-0 font-sans">
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapUpdater properties={properties} selectedPropertyId={selectedPropertyId} />
      <MarkerClusterGroup chunkedLoading maxClusterRadius={40}>
      {properties.map((property) => (
        <Marker 
          key={property.id} 
          position={[property.lat, property.lng]} 
          icon={getIconForType(property.type)}
          ref={(m) => {
            if (m) markerRefs.current[property.id] = m;
          }}
          eventHandlers={{
            click: () => onPropertySelect?.(property.id)
          }}
        >
          <Popup>
            <div className="min-w-[260px] max-w-[300px] font-sans">
              {property.image && (
                <div className="w-[calc(100%+28px)] -mx-[14px] -mt-[14px] h-36 mb-3 rounded-t-lg overflow-hidden bg-gray-100 flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={property.image} alt={property.name} className="w-full h-full object-cover" />
                </div>
              )}
              <h3 className="font-bold text-base text-gray-900 mb-3 px-1">{property.name}</h3>
              
              <div className="max-h-[220px] overflow-y-auto mb-3 pr-1 flex flex-col gap-0 border border-t-0 border-gray-200 rounded-b-sm">
                
                <table className="w-full border-collapse text-[13px] border-t border-gray-200">
                  <tbody>
                    {property.landArea && (
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 bg-white text-gray-800 text-center w-1/2 font-medium">Land Area</td>
                        <td className="p-2 bg-white text-gray-700 text-center w-1/2 border-l border-gray-200">{property.landArea}</td>
                      </tr>
                    )}
                    {property.totalUnits && (
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 bg-white text-gray-800 text-center font-medium">Units</td>
                        <td className="p-2 bg-white text-gray-700 text-center border-l border-gray-200">{property.totalUnits}</td>
                      </tr>
                    )}
                    {property.towers && (
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 bg-white text-gray-800 text-center font-medium">Towers</td>
                        <td className="p-2 bg-white text-gray-700 text-center border-l border-gray-200">{property.towers}</td>
                      </tr>
                    )}
                    <tr className="border-b border-gray-200 last:border-0">
                      <td className="p-2 bg-white text-gray-800 text-center font-medium">Possession</td>
                      <td className="p-2 bg-white text-gray-700 text-center border-l border-gray-200">{formatHandover(property.handover)}</td>
                    </tr>
                    {property.status && (
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 bg-white text-gray-800 text-center font-medium">Status</td>
                        <td className="p-2 bg-white text-gray-700 text-center border-l border-gray-200">{property.status}</td>
                      </tr>
                    )}
                  </tbody>
                </table>

                {property.units && property.units.length > 0 && (
                  <table className="w-full border-collapse text-[13px] border-t border-gray-200">
                    <thead className="sticky top-0 shadow-sm" style={{ zIndex: 10 }}>
                      <tr className="border-b border-gray-200">
                        <td className="p-2 font-medium text-blue-600 text-center bg-[#f4f7fc]">Type</td>
                        <td className="p-2 font-medium text-blue-600 text-center bg-[#f4f7fc] border-l border-gray-200">Size (sft)</td>
                        <td className="p-2 font-medium text-blue-600 text-center bg-[#f4f7fc] border-l border-gray-200">Price</td>
                      </tr>
                    </thead>
                    <tbody>
                      {property.units.map((unit, idx) => (
                        <tr key={idx} className="border-b border-gray-200 last:border-0">
                          <td className="p-2 text-center text-gray-700 bg-white">{unit.type}</td>
                          <td className="p-2 text-center text-gray-700 bg-white border-l border-gray-200">{unit.size}</td>
                          <td className="p-2 text-center text-gray-700 whitespace-nowrap bg-white border-l border-gray-200">{unit.price}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {(!property.units || property.units.length === 0) && (
                  <table className="w-full border-collapse text-[13px] border-t border-gray-200">
                    <tbody>
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 text-gray-800 text-center w-1/2 font-medium">Location</td>
                        <td className="p-2 text-center text-gray-700 border-l border-gray-200 bg-white">{property.location}</td>
                      </tr>
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 text-gray-800 text-center font-medium">Type</td>
                        <td className="p-2 text-center font-medium text-blue-600 border-l border-gray-200 bg-white">{property.bhk}</td>
                      </tr>
                      <tr className="border-b border-gray-200 last:border-0">
                        <td className="p-2 text-gray-800 text-center font-medium">Price</td>
                        <td className="p-2 text-center font-medium text-blue-600 border-l border-gray-200 bg-white">
                          {property.budget >= 10000000 
                            ? `₹${(property.budget / 10000000).toFixed(2)} Cr` 
                            : `₹${(property.budget / 100000).toFixed(2)} L`}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                )}
              </div>
              
              <div className="flex flex-col gap-2 mt-1">
                <button className="w-full py-2.5 bg-[#25D366] text-[#0f5132] font-semibold text-sm rounded-lg shadow-sm hover:bg-[#20b858] transition-colors focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-1">
                  WhatsApp
                </button>
                <button className="w-full py-2.5 bg-[#0F172A] text-[#38bdf8] font-semibold text-sm rounded-lg shadow-sm hover:bg-[#1e293b] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0F172A] focus:ring-offset-1">
                  Details
                </button>
              </div>
            </div>
          </Popup>
        </Marker>
      ))}
      </MarkerClusterGroup>
      <PopupOpener selectedPropertyId={selectedPropertyId} markerRefs={markerRefs} />
    </MapContainer>
  );
}

function MapUpdater({ properties, selectedPropertyId }: { properties: Property[], selectedPropertyId?: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (selectedPropertyId) {
      const selected = properties.find(p => p.id === selectedPropertyId);
      if (selected) {
        map.flyTo([selected.lat, selected.lng], 16, { animate: true, duration: 1.5 });
      }
    } else if (properties.length > 0) {
      const bounds = L.latLngBounds(properties.map(p => [p.lat, p.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    }
  }, [properties, map, selectedPropertyId]);
  return null;
}

function PopupOpener({ selectedPropertyId, markerRefs }: { selectedPropertyId?: string | null, markerRefs: React.MutableRefObject<{[key: string]: L.Marker | null}> }) {
  useEffect(() => {
    if (selectedPropertyId && markerRefs.current && markerRefs.current[selectedPropertyId]) {
      const marker = markerRefs.current[selectedPropertyId];
      // small timeout allows the map to start flying before opening popup 
      setTimeout(() => {
        if (marker && !marker.isPopupOpen()) {
          marker.openPopup();
        }
      }, 300);
    }
  }, [selectedPropertyId, markerRefs]);
  return null;
}
