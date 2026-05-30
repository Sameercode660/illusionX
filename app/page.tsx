"use client";

import { useRouter } from "next/navigation";

export default function LandingPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 gap-10">

      <h1 className="text-5xl font-bold text-white tracking-tight">
        illusion<span className="text-indigo-500">X</span>
      </h1>

      <div className="flex gap-4">
        <button
          onClick={() => router.push("/login")}
          className="px-6 py-2.5 text-sm font-medium text-white border border-zinc-700 rounded-lg hover:bg-zinc-800 transition"
        >
          Log in
        </button>
        <button
          onClick={() => router.push("/signup")}
          className="px-6 py-2.5 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-500 transition"
        >
          Sign up
        </button>
      </div>

    </main>
  );
}