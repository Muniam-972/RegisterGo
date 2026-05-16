"use client";

import { useEffect } from "react";
import { useAuth } from "../../contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function Dashboard(){
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/");
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 text-white px-6 py-10">
      <div className="max-w-6xl mx-auto">
      
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-blue-400 mb-2">
             Dashboard
            </p>

           

            <p className="text-slate-300 mt-3 max-w-2xl text-lg">
              Manage your registration forms, track submissions, and create
              professional workflows in seconds.
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-lg border border-white/10 rounded-2xl px-6 py-4 shadow-2xl">
            <p className="text-slate-300 text-sm">Logged in as</p>
            <p className="font-semibold text-lg truncate max-w-[240px]">
              {user?.email}
            </p>
          </div>

          
        </div>
       <div className="mt-12">

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
   
    <button
      onClick={() => router.push("/previous-forms")}
      className="group bg-white/10 border border-white/10 hover:border-blue-400/40 hover:bg-white/15 transition-all duration-300 rounded-3xl p-7 text-left shadow-xl backdrop-blur-md"
    >
      <div className="flex items-center justify-between mb-6 hover:cursor-pointer hover:scale-105 transition-transform">
        <div className="bg-blue-500/20 text-blue-300 p-4 rounded-2xl">
          📄
        </div>

        <span className="text-slate-400 group-hover:translate-x-1 transition-transform">
          →
        </span>
      </div>

      <h3 className="text-xl font-semibold mb-2">View Forms</h3>

      <p className="text-slate-300 text-sm leading-relaxed">
        Access and manage all previously created registration forms.
      </p>
    </button>
    <button
      onClick={() => router.push("/create-form")}
      className="group bg-blue-600 hover:bg-blue-500 transition-all duration-300 rounded-3xl p-7 text-left shadow-2xl border border-blue-400/20"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="bg-white/20 p-4 rounded-2xl">
          ✨
        </div>

        <span className="text-white group-hover:translate-x-1 transition-transform">
          →
        </span>
      </div>

      <h3 className="text-xl font-semibold mb-2">Create Form</h3>

      <p className="text-blue-100 text-sm leading-relaxed">
        Build a new registration form with a clean and fast workflow.
      </p>
    </button>
  </div>
</div>
      </div>
    </div>
  );
}