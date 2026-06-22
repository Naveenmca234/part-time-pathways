export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#19387E]/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <div className="text-2xl font-black">Part Time Pathways</div>
        <nav className="hidden items-center gap-8 md:flex">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#categories">Categories</a>
          <a href="/admin" className="rounded-full bg-white px-5 py-2 font-bold text-[#19387E]">Admin</a>
        </nav>
      </div>
    </header>
  );
}
