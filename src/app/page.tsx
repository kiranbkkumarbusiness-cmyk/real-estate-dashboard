import { fetchProperties } from "@/lib/api";
import Dashboard from "@/components/Dashboard";

export default async function Home() {
  const properties = await fetchProperties();

  return (
    <main className="min-h-screen bg-gray-50">
      <Dashboard initialData={properties} />
    </main>
  );
}
