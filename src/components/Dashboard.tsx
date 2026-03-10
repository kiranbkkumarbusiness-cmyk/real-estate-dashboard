"use client";

import { useMemo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { Phone, MessageCircle } from "lucide-react";
import { Property } from "@/types";
import { FilterState } from "./Filters";
import Filters from "./Filters";
import PropertyList from "./PropertyList";

// Dynamically import map to avoid SSR issues with leaflet window object
const MapView = dynamic(() => import("./Map"), { 
  ssr: false,
  loading: () => <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 animate-pulse text-gray-400 border-l border-gray-200 dark:border-gray-800">Loading Map Interactive Demo...</div>
});

import { formatHandover, parsePriceToNumber } from "@/lib/utils";

export default function Dashboard({ initialData }: { initialData: Property[] }) {
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterState>({
    bhk: [],
    minPrice: "",
    maxPrice: "",
    handoverMonth: "",
    handoverYear: "",
    location: "",
  });
  const [sortBy, setSortBy] = useState<string>("default");

  const handleResetFilters = () => {
    setFilters({
      bhk: [],
      minPrice: "",
      maxPrice: "",
      handoverMonth: "",
      handoverYear: "",
      location: "",
    });
    setSortBy("default");
    if (typeof window !== "undefined") {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  // Load from URL on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (Array.from(params.keys()).length > 0) {
        const urlBhk = params.getAll("bhk");
        setFilters({
          bhk: urlBhk.length > 0 ? urlBhk : [],
          minPrice: params.get("minPrice") ? Number(params.get("minPrice")) : "",
          maxPrice: params.get("maxPrice") ? Number(params.get("maxPrice")) : "",
          handoverMonth: params.get("handoverMonth") || "",
          handoverYear: params.get("handoverYear") || "",
          location: params.get("location") || "",
        });
        const urlSort = params.get("sort");
        if (urlSort) setSortBy(urlSort);
      }
    }
  }, []);

  // Save to URL on change
  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams();
    filters.bhk.forEach(b => params.append("bhk", b));
    if (filters.minPrice !== "") params.set("minPrice", String(filters.minPrice));
    if (filters.maxPrice !== "") params.set("maxPrice", String(filters.maxPrice));
    if (filters.handoverMonth) params.set("handoverMonth", filters.handoverMonth);
    if (filters.handoverYear) params.set("handoverYear", filters.handoverYear);
    if (filters.location) params.set("location", filters.location);
    if (sortBy !== "default") params.set("sort", sortBy);
    
    const queryString = params.toString();
    const newUrl = queryString ? `?${queryString}` : window.location.pathname;
    
    if (window.location.search !== `?${queryString}` && !(window.location.search === "" && queryString === "")) {
      window.history.replaceState(null, '', newUrl);
    }
  }, [filters, sortBy]);

  const uniqHandover = useMemo(() => {
    return Array.from(new Set(initialData.map(p => p.handover))).filter(Boolean);
  }, [initialData]);

  const filteredProperties = useMemo(() => {
    let result = initialData.filter(property => {
      // Handover Match
      const propHandover = property.handover || "";
      const isPropRtm = propHandover.toLowerCase() === "ready to move" || propHandover.toLowerCase() === "rtm";
      
      const filterMonth = filters.handoverMonth;
      const filterYear = filters.handoverYear;

      if (filterMonth !== "" || filterYear !== "") {
        if (filterMonth === "Ready to Move" || filterYear === "Ready to Move") {
          if (!isPropRtm) return false;
        } else {
          if (isPropRtm) return false;
          if (filterMonth !== "" && !propHandover.toLowerCase().includes(filterMonth.toLowerCase())) return false;
          if (filterYear !== "" && !propHandover.includes(filterYear)) return false;
        }
      }
      
      // Location & Name Match
      if (filters.location !== "") {
        const query = filters.location.toLowerCase();
        const matchesLocation = property.location.toLowerCase().includes(query);
        const matchesName = property.name.toLowerCase().includes(query);
        if (!matchesLocation && !matchesName) return false;
      }

      // Correlated BHK & Budget Match
      const hasBhkFilter = filters.bhk.length > 0;
      const hasMinPrice = filters.minPrice !== "";
      const hasMaxPrice = filters.maxPrice !== "";

      if (property.units && property.units.length > 0) {
        // Evaluate per-unit
        let unitMatched = false;
        if (!hasBhkFilter && !hasMinPrice && !hasMaxPrice) {
          unitMatched = true; // No relevant filters active
        } else {
          for (const unit of property.units) {
            let matchesBhk = true;
            if (hasBhkFilter) {
              matchesBhk = filters.bhk.some(selectedBhk => 
                unit.type.toLowerCase().includes(selectedBhk.toLowerCase())
              );
            }
            
            let matchesPrice = true;
            if (hasMinPrice || hasMaxPrice) {
              const unitPriceNum = parsePriceToNumber(unit.price);
              if (hasMinPrice && unitPriceNum < (filters.minPrice as number)) matchesPrice = false;
              if (hasMaxPrice && unitPriceNum > (filters.maxPrice as number)) matchesPrice = false;
            }

            if (matchesBhk && matchesPrice) {
              unitMatched = true;
              break; // Found at least one unit satisfying both criteria
            }
          }
        }
        if (!unitMatched) return false;
        
      } else {
        // Fallback for properties without detailed units
        if (hasBhkFilter) {
          const hasMatch = filters.bhk.some(selectedBhk => 
            property.bhk.toLowerCase().includes(selectedBhk.toLowerCase())
          );
          if (!hasMatch) return false;
        }
        if (hasMinPrice && property.budget < (filters.minPrice as number)) return false;
        if (hasMaxPrice && property.budget > (filters.maxPrice as number)) return false;
      }
      
      return true;
    });

    if (sortBy !== "default") {
      result = [...result].sort((a, b) => {
        if (sortBy === "price-asc") return a.budget - b.budget;
        if (sortBy === "price-desc") return b.budget - a.budget;
        if (sortBy === "name-asc") return a.name.localeCompare(b.name);
        return 0;
      });
    }

    return result;
  }, [initialData, filters, sortBy]);

  return (
    <div className="flex flex-col lg:flex-row h-screen overflow-hidden bg-gray-50 dark:bg-gray-900 font-sans">
      {/* Left Panel: Filters & List */}
      <div className="w-full lg:w-[450px] xl:w-[500px] flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10 transition-all">
        {/* Header */}
        <div className="p-6 pb-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-end backdrop-blur-sm sticky top-0">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Inventory Dashboard</h1>
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400 mt-1 flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
              </span>
              Live Synced
            </p>
          </div>
        </div>

        {/* Scrollable Filters & List Area */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-8 p-6 bg-gray-50/50 dark:bg-gray-800/20 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm">
            <Filters 
              filters={filters} 
              setFilters={setFilters} 
              sortBy={sortBy}
              setSortBy={setSortBy}
              uniqHandover={uniqHandover} 
              resetFilters={handleResetFilters}
            />
          </div>

          <div className="flex items-center justify-between mb-5 px-1">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
              {filteredProperties.length} Properties Found
            </h2>
          </div>
          
          <PropertyList 
            properties={filteredProperties} 
            selectedPropertyId={selectedPropertyId}
            onPropertySelect={setSelectedPropertyId}
          />
        </div>
      </div>

      {/* Right Panel: Map */}
      <div className="flex-1 h-[50vh] lg:h-full relative z-0">
        <MapView 
          properties={filteredProperties} 
          selectedPropertyId={selectedPropertyId}
          onPropertySelect={setSelectedPropertyId}
        />
      </div>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
        <a 
          href="https://wa.me/91XXXXXXXXXX" // Replace with actual number
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:bg-[#20b858] hover:scale-105 transition-all focus:outline-none focus:ring-2 focus:ring-[#25D366] focus:ring-offset-2"
          aria-label="Contact on WhatsApp"
        >
          <MessageCircle className="w-7 h-7" />
        </a>
        <a 
          href="tel:+91XXXXXXXXXX" // Replace with actual number
          className="flex items-center justify-center w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 hover:scale-105 transition-all focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          aria-label="Call Now"
        >
          <Phone className="w-6 h-6" />
        </a>
      </div>
    </div>
  );
}
