const stats = [
  ["Active Field Jobs", "18", "Workers currently checked in"],
  ["Geo Verified", "96%", "Check-ins inside assigned radius"],
  ["High Risk", "3", "Need admin review"],
  ["SOS Alerts", "1", "Open safety case"],
  ["Trust Avg", "91/100", "Worker platform trust"],
  ["Commission", "₹48,600", "This month"],
  ["AI Ranked", "128", "Applications scored"],
  ["Offline Sync", "42", "Recovered field events"],
  ["Face Verified", "89%", "Selfie attendance passed"]
];

const liveJobs = [
  { worker: "Naveen", job: "Construction Helper", location: "Chennai Central", status: "Checked In", distance: "18m", risk: "LOW" },
  { worker: "Rahul", job: "Delivery Person", location: "Anna Nagar", status: "Route Tracking", distance: "72m", risk: "LOW" },
  { worker: "Kumar", job: "Event Staff", location: "T Nagar", status: "Outside Fence", distance: "690m", risk: "HIGH" }
];

const fraudSignals = [
  "Proof image captured outside assigned job radius",
  "Very short work duration under 15 minutes",
  "Same proof image reused in another booking",
  "Worker moved outside geo-fence multiple times"
];

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="rounded-[2rem] bg-gradient-to-r from-blue-900 to-blue-600 p-8 text-white shadow-xl">
          <p className="font-semibold text-blue-100">Admin Panel</p>
          <h1 className="mt-2 text-4xl font-black">Smart Field Intelligence Dashboard</h1>
          <p className="mt-3 max-w-3xl text-blue-100">Monitor active workers, live geo-fence status, trust score, AI fraud signals, OTP completion, safety alerts, and payment invoices.</p>
        </div>

        <section className="mt-8 grid gap-4 md:grid-cols-3 lg:grid-cols-9">
          {stats.map(([title, value, desc]) => (
            <div key={title} className="rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-100">
              <p className="text-sm font-bold text-slate-500">{title}</p>
              <h2 className="mt-2 text-3xl font-black text-slate-900">{value}</h2>
              <p className="mt-2 text-xs font-semibold text-slate-500">{desc}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-slate-900">Admin Live Map</h2>
                <p className="mt-1 text-sm font-semibold text-slate-500">Active workers and assigned job geo-fence.</p>
              </div>
              <span className="rounded-full bg-green-100 px-4 py-2 text-sm font-black text-green-700">LIVE</span>
            </div>
            <div className="mt-6 rounded-[2rem] bg-blue-50 p-5">
              <div className="relative h-80 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-blue-100 via-white to-green-100">
                <div className="absolute left-[22%] top-[35%] rounded-full bg-blue-700 px-4 py-2 text-xs font-black text-white shadow-lg">Chennai Central</div>
                <div className="absolute left-[62%] top-[28%] rounded-full bg-green-600 px-4 py-2 text-xs font-black text-white shadow-lg">Anna Nagar</div>
                <div className="absolute left-[48%] top-[68%] rounded-full bg-red-600 px-4 py-2 text-xs font-black text-white shadow-lg">Risk</div>
                <div className="absolute inset-x-8 bottom-6 rounded-2xl bg-white/90 p-4 text-sm font-bold text-slate-600 shadow">Map-ready layout: connect Google Maps / Mapbox later. Backend already returns live worker location, job coordinates, radius, distance and risk.</div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-2xl font-black text-slate-900">AI Fraud Detection</h2>
            <p className="mt-1 text-sm font-semibold text-slate-500">Automatic red flags from field activity.</p>
            <div className="mt-5 space-y-3">
              {fraudSignals.map((signal) => (
                <div key={signal} className="rounded-2xl bg-red-50 p-4 text-sm font-bold text-red-700">{signal}</div>
              ))}
            </div>
          </div>
        </section>



        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-2xl font-black text-slate-900">AI Worker Ranking</h2>
            <p className="mt-2 text-sm font-semibold text-slate-500">Ranks applicants using skills, distance, trust score, rating, completed jobs, fraud risk and availability.</p>
            <div className="mt-5 rounded-2xl bg-blue-50 p-4 font-bold text-blue-800">Top recommendation: Naveen • 96/100 • Verified • 18m away</div>
          </div>
          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-2xl font-black text-slate-900">Demand Forecast</h2>
            <p className="mt-2 text-sm font-semibold text-slate-500">Predicts which categories and locations need more workers tomorrow.</p>
            <div className="mt-5 rounded-2xl bg-green-50 p-4 font-bold text-green-800">High demand: Delivery in Erode, Event Staff in Coimbatore</div>
          </div>
          <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
            <h2 className="text-2xl font-black text-slate-900">Documents</h2>
            <p className="mt-2 text-sm font-semibold text-slate-500">PDF job contracts, invoices, and worker experience certificates.</p>
            <div className="mt-5 rounded-2xl bg-purple-50 p-4 font-bold text-purple-800">PDF-ready: Contract + Certificate + Invoice</div>
          </div>
        </section>

        <section className="mt-8 rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-100">
          <h2 className="text-2xl font-black text-slate-900">Active Field Jobs</h2>
          <div className="mt-5 overflow-hidden rounded-2xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-slate-600"><tr><th className="p-4">Worker</th><th>Job</th><th>Location</th><th>Status</th><th>Distance</th><th>Risk</th></tr></thead>
              <tbody>
                {liveJobs.map((row) => (
                  <tr key={row.worker} className="border-t border-slate-100 font-bold text-slate-700">
                    <td className="p-4">{row.worker}</td><td>{row.job}</td><td>{row.location}</td><td>{row.status}</td><td>{row.distance}</td>
                    <td><span className={`rounded-full px-3 py-1 text-xs ${row.risk === "HIGH" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{row.risk}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
