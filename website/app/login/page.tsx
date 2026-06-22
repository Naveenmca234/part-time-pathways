export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#4568A6] to-[#19387E] px-6">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <h1 className="text-center text-3xl font-black text-gray-900">Login</h1>
        <p className="mt-2 text-center text-gray-500">Worker / Work Giver / Admin</p>
        <input className="mt-8 w-full rounded-2xl border px-4 py-4" placeholder="Email" />
        <input className="mt-4 w-full rounded-2xl border px-4 py-4" placeholder="Password" type="password" />
        <button className="mt-6 w-full rounded-2xl bg-green-600 py-4 font-black text-white">Login</button>
      </div>
    </main>
  );
}
