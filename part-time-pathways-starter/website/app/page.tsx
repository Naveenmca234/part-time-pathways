import { FeatureCard } from "../components/FeatureCard";
import { Navbar } from "../components/Navbar";
import { StatCard } from "../components/StatCard";

const features = [
  ["Smart Job Matching", "Workers get recommended jobs based on skills, location, availability, and past bookings."],
  ["Verified Workers", "Profile verification, ratings, completed jobs, and safety features increase trust."],
  ["Booking Management", "Work Givers can post jobs, accept workers, track bookings, and confirm completion."],
  ["Wallet System", "Simulated worker earnings, work giver spending, and platform commission reports."],
  ["Complaint System", "Workers and Work Givers can raise disputes for admin review."],
  ["Admin Analytics", "Admin dashboard shows users, jobs, bookings, revenue, categories, and locations."],
  ["AI Chat Assistant", "Workers and Work Givers can ask for jobs, earnings, ranking, fraud explanation, contracts and certificates."],
  ["Face Verification", "Selfie attendance verification prevents proxy attendance before check-in."],
  ["Offline Field Sync", "Check-in, route points, proof photos and checkout can sync after poor network recovers."],
  ["PDF Contracts", "Generate job agreements, invoices, and worker experience certificates for professional documentation."],
  ["Production Review Pack", "Demo mode, notification center, saved filters, shortlist, replacement, calendar, performance dashboard, verification queue and PDF reports."]
];

const categories = ["Construction", "Delivery", "Cleaning", "Event Staff", "Retail Assistant", "Data Entry", "Helper", "House Shifting"];

export default function Home() {
  return (
    <main>
      <Navbar />
      <section className="bg-gradient-to-br from-[#4568A6] to-[#19387E] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-24 md:grid-cols-2 md:items-center">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-white/15 px-4 py-2 font-bold">AI-Based Part-Time Job Matching Platform</p>
            <h1 className="text-5xl font-black leading-tight md:text-7xl">Find work. Hire workers. Finish jobs faster.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-blue-50">Part Time Pathways connects Workers and Work Givers through smart recommendations, AI assistant, face verification, offline sync, PDF contracts, wallet, complaints, and admin analytics.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a className="rounded-full bg-white px-8 py-4 font-black text-[#19387E]" href="/login">Get Started</a>
              <a className="rounded-full border border-white/40 px-8 py-4 font-black text-white" href="#how">See How It Works</a>
              <a className="rounded-full border border-white/40 px-8 py-4 font-black text-white" href="/review">Review Pack</a>
            </div>
          </div>
          <div className="rounded-[2rem] bg-white/10 p-5 shadow-2xl backdrop-blur">
            <div className="rounded-[1.5rem] bg-white p-6 text-gray-900">
              <div className="mb-5 text-2xl font-black">Recommended Job</div>
              <div className="rounded-3xl border p-5">
                <div className="flex items-center justify-between"><h3 className="text-2xl font-black">Construction Helper</h3><b className="text-2xl text-green-600">₹500</b></div>
                <p className="mt-4 text-gray-600">Chennai Central • 9:00 AM - 5:00 PM</p>
                <div className="mt-4 inline-flex rounded-full bg-blue-50 px-4 py-2 font-black text-[#19387E]">95% match</div>
                <button className="mt-6 w-full rounded-2xl bg-green-600 py-4 font-black text-white">Apply Now</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-6 py-14 md:grid-cols-4">
        <StatCard value="3" label="User Roles" />
        <StatCard value="15+" label="Core Modules" />
        <StatCard value="95%" label="Smart Match Score" />
        <StatCard value="24/7" label="Admin Monitoring" />
      </section>

      <section id="how" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-4xl font-black">How it works</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <FeatureCard title="1. Post or Find Job" text="Work Givers post jobs and Workers search jobs by category, location, time, and payment." />
          <FeatureCard title="2. Apply and Accept" text="Workers apply. Work Givers accept or reject applications after viewing profile and rating." />
          <FeatureCard title="3. Complete and Earn" text="Worker checks in, completes work, uploads proof, gets payment, and both sides review." />
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-4xl font-black">Premium project features</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {features.map(([title, text]) => <FeatureCard key={title} title={title} text={text} />)}
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="text-4xl font-black">Popular categories</h2>
        <div className="mt-8 flex flex-wrap gap-4">
          {categories.map((cat) => <span key={cat} className="rounded-full bg-white px-6 py-4 font-black text-[#19387E] shadow">{cat}</span>)}
        </div>
      </section>

      <footer className="mt-12 bg-[#19387E] px-6 py-10 text-center text-white">
        <p className="text-xl font-black">Part Time Pathways</p>
        <p className="mt-2 text-blue-100">Connecting Workers and Work Givers through smart job recommendation.</p>
      </footer>
    </main>
  );
}
