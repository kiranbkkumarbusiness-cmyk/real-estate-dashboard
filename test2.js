const inventoryStr = `[
{
type: "30x40",
size: "1200",
price: "1.02 Cr Onwards"
},
{ type: "40x60",
size: "2400",
price: "2.04 Cr Onwards"
},
]`;

let parsed;
try {
  let relaxed = inventoryStr.replace(/(['"])?([a-zA-Z0-9_]+)(['"])?:/g, '"$2":');
  // Remove trailing commas
  relaxed = relaxed.replace(/,\s*([\]}])/g, '$1');
  parsed = JSON.parse(relaxed);
  console.log("Success!", parsed);
} catch (e) {
  console.error("Failed:", e);
}
