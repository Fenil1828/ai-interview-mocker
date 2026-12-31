import React, { useEffect, useState } from "react";
import { Show, UserButton } from "@clerk/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  BookOpen,
  Compass,
  Crown,
  Home,
  LayoutDashboard,
  Mail,
  Menu,
  X,
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

const NAV_ITEMS = [
  { label: "Home", to: "/", icon: Home },
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Questions", to: "/dashboard/questions", icon: BookOpen },
  { label: "Analytics", to: "/dashboard/analytics", icon: BarChart3 },
  { label: "Upgrade", to: "/dashboard/upgrade", icon: Crown },
  { label: "How it Works?", to: "/dashboard/how", icon: Compass },
  { label: "Contact", to: "/contact", icon: Mail },
];

function Header() {
  const { pathname: path } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile menu whenever the route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [path]);

  return (
    <header className="sticky top-0 z-40 bg-secondary/95 backdrop-blur-md shadow-sm">
      <div className="flex p-4 items-center justify-between">
        <Link to="/" className="shrink-0">
          <img
            src="/logo.svg"
            alt="Kovai"
            className="h-9 w-auto cursor-pointer"
          />
        </Link>

        {/* Desktop Nav */}
        <ul className="hidden md:flex gap-6">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to}>
              <li
                className={`hover:text-primary hover:font-bold transition-all cursor-pointer ${
                  path === item.to ? "text-primary font-bold" : ""
                }`}
              >
                {item.label}
              </li>
            </Link>
          ))}
        </ul>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <Show when="signed-in">
            <UserButton />
          </Show>
          <Show when="signed-out">
            <Link to="/sign-in">
              <Button size="sm">Sign In</Button>
            </Link>
          </Show>

          {/* Mobile Hamburger Button */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-700 shadow-sm transition-colors duration-200 hover:border-primary/40 hover:text-primary md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen ? (
                <motion.span
                  key="x"
                  initial={{ rotate: -90, opacity: 0, scale: 0.8 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <X className="h-5 w-5" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0, scale: 0.8 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -90, opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Menu className="h-5 w-5" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>

      {/* Smooth Animated Mobile Slide-Down Drawer */}
      <AnimatePresence initial={false}>
        {mobileOpen && (
          <motion.nav
            key="mobile-nav-drawer"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-gray-200/80 bg-white md:hidden"
          >
            <div className="flex flex-col gap-1 p-3">
              {NAV_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const active = path === item.to;
                return (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{
                      delay: 0.06 + idx * 0.045,
                      duration: 0.32,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Link
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 ${
                        active
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

export default Header;
