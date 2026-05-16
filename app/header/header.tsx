
"use client";

import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";
import { useSyncExternalStore } from "react";

export default function Header() {
  const { user, signOut } = useAuth();

  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const handleSignOut = () => {
    signOut();
    window.location.href = "/";
  };

  return (
    <div className="mx-auto w-full px-5 py-4 font-bold bg-blue-500 flex items-center justify-between">
      <h1 className="text-lg font-bold text-white">RegisterGo</h1>

      <nav>
        <ul className="flex gap-4 text-white cursor-pointer">
          <li className="hover:text-blue-200 hover:underline transition-colors duration-200">
            <Link href="/">Home</Link>
          </li>
          <li className="hover:text-blue-200 hover:underline transition-colors duration-200">
            <Link href="/about">About</Link>
          </li>
          <li className="hover:text-blue-200 hover:underline transition-colors duration-200">
            {!mounted ? (
              <Link href="/signin">Sign In</Link>
            ) : user ? (
              <div className="flex items-center gap-2">
                <button
                  className="w-8 h-8 bg-white text-blue-600 rounded-full font-bold hover:bg-blue-100 transition-colors duration-200"
                  title={user.email}
                >
                  {user.email.charAt(0).toUpperCase()}
                </button>
                <button
                  onClick={handleSignOut}
                  className="text-sm hover:text-blue-200 transition-colors duration-200"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link href="/signin">Sign In</Link>
            )}
          </li>
  
        </ul>
      </nav>
    </div>
  );
}