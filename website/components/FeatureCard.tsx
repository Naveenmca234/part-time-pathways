export function FeatureCard({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-3xl bg-white p-7 shadow-lg transition hover:-translate-y-1 hover:shadow-xl">
      <div className="mb-4 h-12 w-12 rounded-2xl bg-blue-100" />
      <h3 className="text-xl font-black text-gray-900">{title}</h3>
      <p className="mt-3 leading-7 text-gray-600">{text}</p>
    </div>
  );
}
