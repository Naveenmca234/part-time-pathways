const sections = [
  ["Mobile App", "Worker flow, Work Giver flow, field proof, AI workspace, final readiness screen"],
  ["Backend", "Auth, refresh token, jobs, bookings, geo-fence, AI, chat, uploads, audit logs, reports"],
  ["Admin", "Review dashboard, fraud dashboard, live map, verification queue, storage review, audit logs"],
  ["Deployment", "MongoDB Atlas, Render/Railway, Vercel, Expo APK, Docker, GitHub Actions"],
  ["Documentation", "SRS, ER, DFD, use case, test cases, viva, demo script, Postman collection"]
];

export default function FinalPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <section className="mx-auto max-w-6xl px-6 py-16">
        <p className="mb-3 text-sm font-bold uppercase tracking-[0.3em] text-sky-300">No More Add Stage</p>
        <h1 className="text-4xl font-black md:text-6xl">Part Time Pathways is feature-complete.</h1>
        <p className="mt-5 max-w-3xl text-lg text-slate-300">
          This final pack includes AI matching, geo-fencing, trust intelligence, field verification, face/selfie verification, wallet, admin analytics, deployment, security, audit logging, Postman testing and full documentation.
        </p>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {sections.map(([title, body]) => (
            <div key={title} className="rounded-3xl border border-white/10 bg-white/10 p-6 shadow-xl">
              <h2 className="text-2xl font-black text-sky-200">{title}</h2>
              <p className="mt-3 text-slate-300">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
