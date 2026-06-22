const steps = [
  "Create MongoDB Atlas cluster and add MONGODB_URI",
  "Create Cloudinary unsigned upload preset for profile/proof images",
  "Deploy backend on Render or Railway using backend package scripts",
  "Deploy website on Vercel with NEXT_PUBLIC_API_URL",
  "Build APK using EAS and test demo login on Android",
  "Import Postman collection and verify health, auth, jobs, booking and admin APIs",
  "Run final demo script from docs/DEMO_SCRIPT.md"
];

export default function DeploymentPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <section className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-4xl font-black text-slate-950">Deployment Checklist</h1>
        <p className="mt-4 text-slate-600">Use this page during final review preparation to prove the project is live-demo ready.</p>
        <div className="mt-8 space-y-4">
          {steps.map((step, index) => (
            <div key={step} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
              <span className="mr-3 rounded-full bg-sky-600 px-3 py-1 text-sm font-black text-white">{index + 1}</span>
              <span className="font-bold text-slate-800">{step}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
