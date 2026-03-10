const SCRIPT_URL = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;

async function check() {
  const res = await fetch("https://script.google.com/macros/s/AKfycbxpo0Tp8PNTWZJHN1c18guXlmx2pgg0Gq4QhkVb8RKdkMG58nRIYL8uMNATFyfof_f0qw/exec");
  const data = await res.json();
  console.log("Total rows:", data.length);
  console.log("First row inventory:", data[0].inventory);
  console.log("First row title:", data[0].title);
}
check();
