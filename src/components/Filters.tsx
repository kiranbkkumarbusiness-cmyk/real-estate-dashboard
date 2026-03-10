"use client";

import { Dispatch, SetStateAction } from "react";
import { Check } from "lucide-react";

export type FilterState = {
  bhk: string[];
  minPrice: number | "";
  maxPrice: number | "";
  handoverMonth: string;
  handoverYear: string;
  location: string;
};

interface FiltersProps {
  filters: FilterState;
  setSortBy: Dispatch<SetStateAction<string>>;
  sortBy: string;
  setFilters: Dispatch<SetStateAction<FilterState>>;
  uniqHandover: string[];
  resetFilters: () => void;
}

const BHK_OPTIONS = ["1 BHK", "1.5 BHK", "2 BHK", "2.5 BHK", "3 BHK", "3.5 BHK", "4 BHK", "4.5 BHK", "4+ BHK", "Plot"];

export default function Filters({ filters, setFilters, sortBy, setSortBy, uniqHandover, resetFilters }: FiltersProps) {
  const handleBhkToggle = (bhdOption: string) => {
    setFilters(prev => {
      if (prev.bhk.includes(bhdOption)) {
        return { ...prev, bhk: prev.bhk.filter(b => b !== bhdOption) };
      }
      return { ...prev, bhk: [...prev.bhk, bhdOption] };
    });
  };

  // Extract unique months and years from the data
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  const years = ["2026", "2027", "2028", "2029", "2030", "2031", "2032"];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">Sort By</h3>
        <button 
          onClick={resetFilters}
          className="text-xs text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 underline font-medium"
        >
          Clear All Filters
        </button>
      </div>
      <div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="default">Default Order</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="name-asc">Name: A to Z</option>
        </select>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">BHK Configuration</h3>
        <div className="flex flex-wrap gap-2">
          {BHK_OPTIONS.map(opt => (
            <button
              key={opt}
              onClick={() => handleBhkToggle(opt)}
              className={`flex items-center px-3 py-1.5 text-sm rounded-full border transition-colors ${
                filters.bhk.includes(opt)
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:border-gray-400"
              }`}
            >
              {filters.bhk.includes(opt) && <Check className="w-3.5 h-3.5 mr-1.5" strokeWidth={3} />}
              {opt}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Budget (INR)</h3>
        <div className="flex items-center gap-3">
          <input
            type="number"
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => setFilters(p => ({ ...p, minPrice: e.target.value ? Number(e.target.value) : "" }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <span className="text-gray-500">-</span>
          <input
            type="number"
            placeholder="Max"
            value={filters.maxPrice}
            onChange={(e) => setFilters(p => ({ ...p, maxPrice: e.target.value ? Number(e.target.value) : "" }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Handover Timeline</h3>
        <div className="flex items-center gap-3">
          <select
            value={filters.handoverMonth}
            onChange={(e) => setFilters(p => ({ ...p, handoverMonth: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">Any Month</option>
            <option value="Ready to Move">Ready to Move</option>
            {months.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <select
            value={filters.handoverYear}
            onChange={(e) => setFilters(p => ({ ...p, handoverYear: e.target.value }))}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <option value="">Any Year</option>
            <option value="Ready to Move">Ready to Move</option>
            {years.map(y => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <h3 className="text-sm font-medium mb-3 text-gray-700 dark:text-gray-300">Project Name / Location</h3>
        <input
          type="text"
          placeholder="Search project or location..."
          value={filters.location}
          onChange={(e) => setFilters(p => ({ ...p, location: e.target.value }))}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        />
      </div>
    </div>
  );
}
