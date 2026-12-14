import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Gamepad2, Menu, Plus, X } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { to: "/", label: "Home", end: true },
  { to: "/games", label: "Games" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/about", label: "About" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-2 rounded-[6px] border border-[#d7a45a]/30 bg-[#1b0509]/85 px-3 py-2.5 shadow-[0_4px_0_rgba(0,0,0,0.45),0_18px_40px_-24px_#000] backdrop-blur-xl">
        <Logo />

        <nav className="ml-3 hidden items-center gap-0.5 md:flex" aria-label="Main navigation">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) => `nav-link ${isActive ? "nav-link-active" : ""}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <button className="btn btn-primary btn-sm hidden sm:inline-flex" onClick={() => navigate("/create")}>
            <Plus className="h-4 w-4" /> Create Room
          </button>
          <button
            className="grid h-10 w-10 place-items-center rounded-[4px] border border-[#d7a45a]/30 bg-[#350711]/70 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="mx-auto mt-2 w-full max-w-6xl rounded-[6px] border border-[#d7a45a]/30 bg-[#1b0509] p-3 shadow-[0_18px_40px_-20px_#000] md:hidden"
          aria-label="Mobile navigation"
        >
          <div className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `nav-link block ${isActive ? "nav-link-active" : ""}`}
              >
                {link.label}
              </NavLink>
            ))}
            <button
              className="btn btn-primary mt-2 w-full"
              onClick={() => {
                setOpen(false);
                navigate("/create");
              }}
            >
              <Gamepad2 className="h-4 w-4" /> Create Room
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
