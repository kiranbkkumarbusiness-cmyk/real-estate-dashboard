import { Property } from "@/types";
import { formatHandover } from "@/lib/utils";
export default function PropertyList({ 
  properties, 
  selectedPropertyId, 
  onPropertySelect 
}: { 
  properties: Property[];
  selectedPropertyId?: string | null;
  onPropertySelect?: (id: string) => void;
}) {
  if (properties.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-500">
        <p>No properties match your filters.</p>
        <p className="text-sm mt-2">Try adjusting the criteria.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 pr-2">
      {properties.map(property => (
        <div 
          key={property.id} 
          onClick={() => onPropertySelect?.(property.id)}
          className={`p-5 border rounded-xl transition-shadow cursor-pointer group hover:border-blue-400 dark:hover:border-blue-700 ${
            selectedPropertyId === property.id 
              ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 shadow-md ring-1 ring-blue-500" 
              : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:shadow-lg"
          }`}
        >
          {property.image && (
            <div className="w-full h-44 mb-4 rounded-lg overflow-hidden bg-gray-100 border border-gray-100 dark:border-gray-700">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={property.image} alt={property.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {property.name}
            </h3>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
              {property.bhk}
            </span>
          </div>
          
          <div className="grid grid-cols-2 gap-y-2 mt-4 text-sm">
            <div className="text-gray-500 dark:text-gray-400">
              <span className="block text-xs uppercase tracking-wider mb-1">Budget</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                ₹{property.budget.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="text-gray-500 dark:text-gray-400">
              <span className="block text-xs uppercase tracking-wider mb-1">Handover</span>
              <span className="font-medium text-gray-900 dark:text-gray-100">
                {formatHandover(property.handover)}
              </span>
            </div>
            <div className="text-gray-500 dark:text-gray-400 col-span-2 mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
              <span className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                {property.location}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
