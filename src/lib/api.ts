import { Property } from "@/types";
import { parsePriceToNumber } from "./utils";

export async function fetchProperties(): Promise<Property[]> {
  const SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
  
  if (!SCRIPT_URL) {
    console.error("No Apps Script URL provided in .env.local file.");
    return [];
  }

  try {
    const res = await fetch(SCRIPT_URL, { cache: "no-store", mode: "cors" });
    if (!res.ok) throw new Error("Failed to fetch data");
    const data = await res.json();
    
    // Process Google Sheet data which might have different row keys based on headers
    return data.map((row: any, i: number) => {
      let unitsParsed = undefined;
      try {
        const inventoryRaw = row.inventory || row.Inventory || row.units || row.Units;
        if (inventoryRaw) {
          let inventoryStr = String(inventoryRaw).trim();
          
          // Clean up Google sheets escaped JSON if present ("[{""type"":...}]")
          if (inventoryStr.startsWith('"') && inventoryStr.endsWith('"')) {
            inventoryStr = inventoryStr.slice(1, -1);
          }
          inventoryStr = inventoryStr.replace(/""/g, '"');

          // Attempt standard JSON parse, or fallback for relaxed text format if needed
          try {
            unitsParsed = JSON.parse(inventoryStr);
          } catch(e) {
            // Very relaxed parse if they forgot quotes on keys like { type: "30x40" }
            let relaxed = inventoryStr.replace(/(['"])?([a-zA-Z0-9_]+)(['"])?:/g, '"$2":'); 
            // Also remove trailing commas
            relaxed = relaxed.replace(/,\s*([\]}])/g, '$1');
            unitsParsed = JSON.parse(relaxed);
          }
        }
      } catch (e) {
        console.warn("Failed to parse units/inventory for row", i);
      }

      // derive budget from units if not explicit
      let budget = row.budget || row.Budget || row.Price;
      if (!budget && unitsParsed && unitsParsed.length > 0) {
        let minPriceStr = unitsParsed[0].price; // e.g., "1.02 Cr Onwards"
        budget = parsePriceToNumber(minPriceStr);
      } else {
        budget = Number(budget) || 0;
      }

      // derive bhk from units if not explicit
      let bhk = row.bhk || row.BHK || row.Bhk;
      if (!bhk && unitsParsed && unitsParsed.length > 0) {
        // e.g., if array has "30x40", "30x50", this will join them or just use the row Type
        const types = Array.from(new Set(unitsParsed.map((u: any) => u.type))).join(", ");
        bhk = types || row.type || row.Type || "Unknown";
      } else if (!bhk) {
        bhk = row.type || row.Type || "Unknown";
      }

      return {
        id: `${row.id || row.ID || 'prop'}-${i}`,
        name: String(row.title || row.Title || row.name || row.Name || row["Property Name"] || "Unknown"),
        type: row.type || row.Type || row["Property Type"] || "Apartment",
        bhk: bhk,
        budget: budget,
        handover: String(row.possession || row.Possession || row.handover || row.Handover || "Ready to Move"),
        location: String(row.location || row.Location || "Bangalore"),
        lat: Number(row.lat || row.Lat || row.Latitude) || 28.435,
        lng: Number(row.lng || row.Lng || row.Longitude) || 77.472,
        landArea: row.area || row.Area || row.landArea || row["Land Area"] || undefined,
        totalUnits: row.units || row.Units || row.totalUnits || row["Total Units"] || undefined,
        towers: row.towers || row.Towers || undefined,
        status: row.status || row.Status || undefined,
        image: row.image || row.Image || row["Image URL"] || undefined,
        units: unitsParsed,
      };
    });
  } catch (error) {
    console.error("Error fetching properties:", error);
    return [];
  }
}
