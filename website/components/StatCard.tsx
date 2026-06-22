export function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-3xl bg-white p-6 text-center shadow-lg">
      <div className="text-4xl font-black text-[#19387E]">{value}</div>
      <div className="mt-2 text-gray-500">{label}</div>
    </div>
  );
}
