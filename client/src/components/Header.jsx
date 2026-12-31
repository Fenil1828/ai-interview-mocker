import React, { useEffect } from "react";
import { SignedIn, SignedOut, UserButton } from "@clerk/clerk-react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

function Header() {
  const { pathname: path } = useLocation();

  useEffect(() => {
    console.log(path);
  }, [path]);

  return (
    <div className="flex p-4 items-center justify-between bg-secondary shadow-sm">
      <Link to="/">
        <img
          src="/logo.svg"
          width={160}
          height={100}
          alt="logo"
          className="cursor-pointer"
        />
      </Link>
      <ul className="hidden md:flex gap-6">
        <Link to="/">
          <li
            className={`hover:text-primary hover:font-bold transition-all
            cursor-pointer
            ${path == "/" && "text-primary font-bold"}
            `}
          >
            Home
          </li>
        </Link>
        <Link to="/dashboard">
          <li
            className={`hover:text-primary hover:font-bold transition-all
            cursor-pointer
            ${path == "/dashboard" && "text-primary font-bold"}
            `}
          >
            Dashboard
          </li>
        </Link>

        <Link to="/dashboard/questions">
          <li
            className={`hover:text-primary hover:font-bold transition-all
            cursor-pointer
            ${path == "/dashboard/questions" && "text-primary font-bold"}
            `}
          >
            Questions
          </li>
        </Link>
        <Link to="/dashboard/upgrade">
          <li
            className={`hover:text-primary hover:font-bold transition-all
            cursor-pointer
            ${path == "/dashboard/upgrade" && "text-primary font-bold"}
            `}
          >
            Upgrade
          </li>
        </Link>
        <Link to="/dashboard/how">
          <li
            className={`hover:text-primary hover:font-bold transition-all
            cursor-pointer
            ${path == "/dashboard/how" && "text-primary font-bold"}
            `}
          >
            How it Works?
          </li>
        </Link>
      </ul>
      <div>
        <SignedIn>
          <UserButton />
        </SignedIn>
        <SignedOut>
          <Link to="/sign-in">
            <Button size="sm">Sign In</Button>
          </Link>
        </SignedOut>
      </div>
    </div>
  );
}

export default Header;
