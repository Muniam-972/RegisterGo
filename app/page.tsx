"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user) {
      router.push("/dashboard");
    }
  }, [user, router]);
  return (
    <main className="min-h-screen bg-white text-gray-800">
      <section className="flex flex-col items-center text-center px-6 py-24 bg-gradient-to-b from-blue-50 to-white">
        <h2 className="text-4xl md:text-5xl font-bold max-w-3xl">
          Simplify Registrations with Register Go
        </h2>

        <p className="mt-6 text-lg text-gray-600 max-w-2xl">
          Create smart forms, generate QR codes, collect responses instantly,
          and manage registrations in one powerful platform.
        </p>

        <div className="mt-8 flex gap-4">
          <Link
            href="/signin"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700"
          >
            Get Started
          </Link>

          <a
            href="#features"
            className="px-6 py-3 border border-blue-600 text-blue-600 rounded-lg font-medium hover:bg-blue-50"
          >
            Learn More
          </a>
        </div>
      </section>

   
      <section id="features" className="px-6 py-20 max-w-6xl mx-auto">
        <h3 className="text-3xl font-bold text-center mb-12">Features</h3>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              title: "Smart Form Builder",
              desc: "Create registration forms in minutes with simple inputs."
            },
            {
              title: "QR Code Sharing",
              desc: "Generate QR codes and share instantly with users."
            },
            {
              title: "Real-Time Data",
              desc: "View responses instantly in your dashboard."
            },
            {
              title: "Secure Storage",
              desc: "Keep all registration data safe and organized."
            },
            {
              title: "Easy Management",
              desc: "Filter, search, and manage participants easily."
            },
            {
              title: "Accessible Anywhere",
              desc: "Use Register Go on mobile, tablet, or desktop."
            },
          ].map((f, i) => (
            <div key={i} className="p-6 rounded-xl border shadow-sm hover:shadow-md transition">
              <h4 className="font-semibold text-lg mb-2">{f.title}</h4>
              <p className="text-gray-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      
      <section id="how" className="bg-gray-50 py-20 px-6">
        <h3 className="text-3xl font-bold text-center mb-12">How It Works</h3>

        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8 text-center">
          {[
            { step: "1", title: "Create Form", desc: "Build your registration form easily." },
            { step: "2", title: "Share QR Code", desc: "Share via QR or link." },
            { step: "3", title: "Collect Data", desc: "Get responses in real time." },
          ].map((s, i) => (
            <div key={i} className="p-6">
              <div className="text-3xl font-bold text-blue-600">{s.step}</div>
              <h4 className="font-semibold mt-2">{s.title}</h4>
              <p className="text-gray-600 mt-2">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      
      <section id="usecases" className="py-20 px-6 max-w-5xl mx-auto text-center">
        <h3 className="text-3xl font-bold mb-8">Who Uses RegisterGo?</h3>

        <p className="text-gray-600 mb-8">
          Perfect for organizations that need fast and simple registrations.
        </p>

        <div className="flex flex-wrap justify-center gap-3">
          {[
            "Universities",
            "Clubs",
            "Events",
            "Workshops",
            "Businesses",
            "Communities",
            "Conferences",
          ].map((item, i) => (
            <span
              key={i}
              className="px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm"
            >
              {item}
            </span>
          ))}
        </div>
      </section>

     
      <section className="bg-blue-600 text-white py-20 text-center px-6">
        <h3 className="text-3xl font-bold">Ready to go paperless?</h3>
        <p className="mt-4 text-blue-100">
          Start managing registrations smarter with Register Go.
        </p>

        <Link
          href="/signin"
          className="mt-6 inline-block px-6 py-3 bg-white text-blue-600 font-semibold rounded-lg"
        >
          Get Started Now
        </Link>
      </section>

     
    </main>
  );
}
