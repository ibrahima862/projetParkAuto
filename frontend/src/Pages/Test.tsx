import { useEffect, useState } from "react";

interface Test {
  message: string;
  status: string;
}

export function Test() {
  const [data, setData] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("http://localhost:8000/api/test");
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json: Test[] = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-gray-500 text-lg animate-pulse">Loading...</p>
      </div>
    );

  if (error)
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-red-600 text-lg font-semibold">Error: {error}</p>
      </div>
    );

  return (
    <div className="max-w-4xl mx-auto p-6 bg-red-50 rounded-xl shadow-md space-y-6">
      <h1 className="text-2xl font-bold text-red-800">Test Page</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {data.map((item, index) => (
          <div
            key={index}
            className="bg-red-100 p-4 rounded-lg shadow hover:shadow-lg transition-shadow duration-300"
          >
            <p className="font-semibold text-red-700">
              Message: <span className="font-normal text-red-800">{item.message}</span>
            </p>
            <p className="font-semibold text-red-700">
              Status: <span className="font-normal text-red-800">{item.status}</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}