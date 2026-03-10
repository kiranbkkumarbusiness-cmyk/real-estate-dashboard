const inventoryStr = `"[
            { type: ""2.5 BHK"", size: ""1485"", price: ""1.77 Cr Onwards"" },
            { type: ""3 BHK"", size: ""1860"", price: ""2.21 Cr Onwards"" }
        ]"`;

console.log("Original:", inventoryStr);

let unitsParsed;
try {
  let cleaned = inventoryStr;
  
  // if wrapped in quotes, unwrap
  if (cleaned.startsWith('"') && cleaned.endsWith('"')) {
    cleaned = cleaned.slice(1, -1);
  }
  
  // remove escaped quotes
  cleaned = cleaned.replace(/""/g, '"');
  
  console.log("Cleaned:", cleaned);
  
  // standard JSON parse logic from api.ts
  try {
    unitsParsed = JSON.parse(cleaned);
  } catch(e) {
    let relaxed = cleaned.replace(/(['"])?([a-zA-Z0-9_]+)(['"])?:/g, '"$2":'); 
    relaxed = relaxed.replace(/,\s*([\]}])/g, '$1');
    unitsParsed = JSON.parse(relaxed);
  }
  console.log("Success:", unitsParsed);
} catch (e) {
  console.error("Failed:", e);
}
