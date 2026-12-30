"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Search, ShoppingBag, User, X } from "lucide-react";
import { BrandLockup } from "@/components/Logo";
import { useCart } from "@/components/cart/CartProvider";
import { cx } from "@/lib/utils";
import { SPACES_URL } from "@/lib/site";

const NAV = [
  { href: "/shop", label: "All furniture" },
  { href: "/vibes", label: "Shop by Vibe" },
  { href: "/#customise", label: "Customise" },
  { href: "/architects", label: "Architects" },
  { href: "/collaborate", label: "Collaborate" },
  { href: "/membership", label: "Membership" },
];

export function Header({ user }: { user: { name: string | null; isAdmin: boolean } | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { count, setOpen, ready } = useCart();
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState(false);
  const [q, setQ] = useState("");
  // Pages whose first section runs under the header.
  const overlay = pathname === "/" || pathname === "/walkthrough";
  const [clear, setClear] = useState<"light" | "dark" | null>(pathname === "/walkthrough" ? "light" : null);

  useEffect(() => {
    setMenu(false);
    setSearch(false);
  }, [pathname]);

  // On the homepage the header floats transparent over the hero film (light text) and over any section
  // marked data-clear-header (dark text unless it says "light"); it is solid everywhere else.
  useEffect(() => {
    const zones = overlay ? [...document.querySelectorAll<HTMLElement>(".hero-scroll, [data-clear-header]")] : [];
    if (!zones.length) return setClear(null);
    const check = () => {
      const z = zones.find((el) => {
        const r = el.getBoundingClientRect();
        return r.top <= 40 && r.bottom > 80;
      });
      setClear(!z ? null : z.dataset.clearHeader === "dark" ? "dark" : "light");
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [pathname, overlay]);
  const transparent = !!clear && !menu && !search;

  return (
    <>
      <header
        className={cx(
          "sticky top-0 z-40 transition-[background-color,color,box-shadow] duration-500",
          transparent ? cx("bg-transparent", clear === "dark" ? "text-ink" : "text-ivory") : "bg-ivory/95 text-ink backdrop-blur-md shadow-[0_1px_0_var(--color-stone-200)]",
          overlay && "-mb-[var(--header-height)]",
        )}
      >
        <div className="container-lux flex h-[var(--header-height)] items-center justify-between gap-3 max-[359px]:gap-1 sm:gap-6">
          <Link href="/" aria-label="Atmosfere Living home" className="min-w-0 shrink-0">
            <BrandLockup />
          </Link>

          <nav className="hidden xl:flex items-center gap-6 2xl:gap-9">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="whitespace-nowrap text-[0.68rem] font-medium tracking-[0.18em] uppercase opacity-80 hover:opacity-100 transition-opacity 2xl:text-[0.7rem] 2xl:tracking-[0.2em]"
              >
                {n.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center sm:gap-1">
            <BrandSwitch className="mr-2 hidden md:inline-flex xl:hidden min-[1340px]:inline-flex" />
            <IconBtn label="Search" onClick={() => setSearch((s) => !s)}>
              {search ? <X size={18} strokeWidth={1.4} /> : <Search size={18} strokeWidth={1.4} />}
            </IconBtn>
            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? "Your account" : "Sign in"}
              className="hidden h-10 w-10 place-items-center rounded-full hover:bg-current/5 sm:grid"
            >
              <User size={18} strokeWidth={1.4} />
            </Link>
            <IconBtn label="Open bag" onClick={() => setOpen(true)}>
              <span className="relative">
                <ShoppingBag size={18} strokeWidth={1.4} />
                {ready && count > 0 && (
                  <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[0.6rem] text-ivory">
                    {count}
                  </span>
                )}
              </span>
            </IconBtn>
            <button
              aria-label="Menu"
              onClick={() => setMenu((m) => !m)}
              className="xl:hidden grid h-10 w-9 place-items-center cursor-pointer max-[359px]:w-8 sm:ml-1"
            >
              <span className="relative block h-3 w-6">
                <span className={cx("absolute left-0 h-px w-6 bg-current transition-transform duration-500", menu ? "top-1.5 rotate-45" : "top-0")} />
                <span className={cx("absolute left-0 h-px w-6 bg-current transition-transform duration-500", menu ? "top-1.5 -rotate-45" : "top-3")} />
              </span>
            </button>
          </div>
        </div>

        {search && (
          <form
            className="container-lux pb-6"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(`/shop?q=${encodeURIComponent(q)}`);
            }}
          >
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search vases, lighting, sofas…"
              className="w-full border-b border-stone-200 bg-transparent py-3 font-display text-2xl outline-none placeholder:text-stone-400 focus:border-ink"
            />
          </form>
        )}

        {menu && (
          <nav className="xl:hidden container-lux flex h-[calc(100dvh-var(--header-height))] flex-col justify-between pb-10 pt-6">
            <ul className="space-y-3">
              {NAV.map((n, i) => (
                <li key={n.href} className="rise" style={{ animationDelay: `${i * 50}ms` }}>
                  <Link href={n.href} className="display text-4xl">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="space-y-4">
              <Link href={user ? "/account" : "/login"} className="btn btn-dark">
                {user ? "My account" : "Sign in"}
              </Link>
              <BrandSwitch />
            </div>
          </nav>
        )}
      </header>
    </>
  );
}

/** Switch between the two Atmosfere sites: Living (this one) and Spaces (atmosfere.in). */
function BrandSwitch({ className = "inline-flex" }: { className?: string }) {
  return (
    <div role="group" aria-label="Switch Atmosfere site" className={cx("items-center rounded-full border border-current/20 p-0.5 text-[0.62rem] font-medium tracking-[0.2em] uppercase", className)}>
      <span aria-current="true" className="rounded-full bg-ink px-3 py-1.5 text-ivory">
        Living
      </span>
      <a href={SPACES_URL} className="rounded-full px-3 py-1.5 opacity-70 transition-opacity hover:opacity-100">
        Spaces
      </a>
    </div>
  );
}

function IconBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button aria-label={label} onClick={onClick} className="grid h-10 w-9 place-items-center rounded-full cursor-pointer max-[359px]:w-8 sm:w-10">
      {children}
    </button>
  );
}
