import { NavLink, Outlet } from "react-router";
import { supabase } from "../lib/supabase.ts";

const links = [
  { to: "/matches", label: "Match" },
  { to: "/calls", label: "Chiamate" },
  { to: "/profile", label: "Profilo" },
];

export function Layout() {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-3">
          <NavLink to="/matches" className="text-lg font-semibold tracking-tight text-brand-700">
            Vento
          </NavLink>
          <nav className="flex items-center gap-1 text-sm">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-1.5 ${isActive ? "bg-brand-50 font-medium text-brand-700" : "text-slate-600 hover:bg-slate-100"}`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              className="ml-1 rounded-lg px-3 py-1.5 text-slate-500 hover:bg-slate-100"
              onClick={() => void supabase.auth.signOut()}
            >
              Esci
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
