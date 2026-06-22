const modules = [
  ["Demo Mode", "One-tap Worker, Work Giver and Admin demo login flow for viva."],
  ["Notification Center", "Job accepted, payment, complaint, SOS, shortlist and verification alerts."],
  ["Saved Filters", "Workers save high-value job searches and receive matching alerts."],
  ["Worker Shortlist", "Work Givers keep reliable workers for future jobs."],
  ["Auto Replacement", "When a worker cancels, the next best worker is suggested using AI ranking."],
  ["Job Calendar", "Worker and Work Giver can view bookings by date and shift."],
  ["Performance Dashboard", "Earnings, completion, punctuality, rating, trust and verification score."],
  ["Employer Reliability", "Workers can check safety and payment reliability before applying."],
  ["Verification Queue", "Admin reviews documents, geo proof, selfie verification and complaints."],
  ["PDF Reports", "Admin summary report, CSV export, contracts and certificates."
  ]
];

const vivaSteps = [
  "Show landing website and explain problem statement.",
  "Login as Demo Worker and show AI recommendations.",
  "Apply for job and open geo-fence proof screen.",
  "Show check-in, live timer, route tracking, geo-tag proof and OTP completion.",
  "Login as Work Giver and explain worker ranking, shortlist and replacement.",
  "Open Admin dashboard and explain fraud risk, trust score, verification queue and PDF reports.",
  "Conclude with business model: commission, subscriptions, referrals and training badges."
];

export default function ReviewPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-7xl">
        <section className="rounded-[2rem] bg-gradient-to-r from-slate-950 to-blue-800 p-10 text-white shadow-xl">
          <p className="font-bold text-blue-100">Final-Year Review Pack</p>
          <h1 className="mt-3 text-5xl font-black">Part Time Pathways is demo-ready, viva-ready and deployment-ready.</h1>
          <p className="mt-5 max-w-4xl text-lg leading-8 text-blue-100">This page summarizes the production polish: notification center, saved filters, shortlist, replacement, calendar, performance, employer reliability, verification queue, PDF reports, documentation, deployment guide and demo script.</p>
        </section>

        <section className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {modules.map(([title, text]) => (
            <div key={title} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-100">
              <h2 className="text-xl font-black text-slate-900">{title}</h2>
              <p className="mt-3 text-sm font-semibold leading-6 text-slate-500">{text}</p>
            </div>
          ))}
        </section>

        <section className="mt-8 rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-slate-100">
          <h2 className="text-3xl font-black text-slate-900">Demo Script</h2>
          <ol className="mt-6 space-y-4">
            {vivaSteps.map((step, index) => (
              <li key={step} className="flex gap-4 rounded-2xl bg-slate-50 p-4 font-bold text-slate-700">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-700 text-white">{index + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </main>
  );
}
