"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  ArrowUpRight,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react"
import { authClient, useSession } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { roleDashboard } from "@/lib/wedplan"
import { toast } from "@/components/toast"

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse services" },
]

export function SiteHeader() {
  const { data: session } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [activePath, setActivePath] = useState(pathname)
  const accountRef = useRef<HTMLDivElement>(null)
  const user = session?.user
  const role = "role" in (user || {}) ? user?.role : undefined
  const light = pathname === "/"

  if (activePath !== pathname) {
    setActivePath(pathname)
    setScrolled(false)
    setMenuOpen(false)
    setAccountOpen(false)
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!accountOpen && !menuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!accountRef.current?.contains(event.target as Node))
        setAccountOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setAccountOpen(false)
      setMenuOpen(false)
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [accountOpen, menuOpen])

  async function handleSignOut() {
    try {
      await authClient.signOut()
      setMenuOpen(false)
      setAccountOpen(false)
      router.push("/")
      router.refresh()
      toast("You have been signed out.")
    } catch {
      toast("Could not sign out. Please try again.", "error")
    }
  }

  function closeMenus() {
    setMenuOpen(false)
    setAccountOpen(false)
  }

  const roundButton = cn(
    "grid size-10 shrink-0 place-items-center overflow-hidden rounded-full border text-[13px] font-semibold backdrop-blur-md transition duration-300",
    light
      ? "border-ivory/30 bg-ivory/10 text-ivory hover:border-ivory/60 hover:bg-ivory/20"
      : "border-border bg-surface text-ivory hover:border-violet hover:bg-lavender/10"
  )

  const menuItem = cn(
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors",
    light
      ? "text-ivory/80 hover:bg-ivory/10 hover:text-ivory"
      : "text-lavender hover:bg-lavender/10 hover:text-ivory"
  )

  return (
    <header
      className={cn(
        "z-50 w-full transition-[background-color,border-color,box-shadow] duration-500",
        pathname === "/" ? "fixed inset-x-0 top-0" : "sticky top-0",
        pathname === "/"
          ? scrolled
            ? "border-b border-border bg-night/80 text-ivory backdrop-blur-xl"
            : "border-b border-transparent bg-transparent text-ivory"
          : "border-b border-border bg-night/90 text-ivory backdrop-blur-xl"
      )}
    >
      <div className="mx-auto flex h-[68px] w-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-8 md:h-[76px] lg:px-12">
        <div className="flex min-w-0 items-center gap-8 lg:gap-12">
          <Link
            aria-label="WedPlan home"
            className="group flex shrink-0 items-center gap-2.5"
            href="/"
            onClick={closeMenus}
          >
            <Image
              alt=""
              className="size-9 rounded-full object-cover ring-1 ring-ivory/25 transition-transform duration-300 group-hover:scale-105"
              height={36}
              priority
              src="/logo.jpeg"
              unoptimized
              width={36}
            />
            <span className="font-display text-[15px] font-semibold tracking-[0.22em] uppercase">
              WedPlan
            </span>
          </Link>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 md:flex"
          >
            {navLinks.map(({ href, label }) => (
              <Link
                className={cn(
                  "relative text-[13px] font-medium tracking-wide transition-opacity duration-300 after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-current after:transition-all after:duration-300 hover:opacity-80 hover:after:w-full",
                  pathname === href && "after:w-full"
                )}
                href={href}
                key={href}
                onClick={closeMenus}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative" ref={accountRef}>
            <button
              aria-expanded={accountOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
              className={roundButton}
              onClick={() => {
                setAccountOpen((open) => !open)
                setMenuOpen(false)
              }}
              type="button"
            >
              {user?.image ? (
                <Image
                  alt=""
                  className="size-full object-cover"
                  height={40}
                  src={user.image}
                  unoptimized
                  width={40}
                />
              ) : user ? (
                <span className="font-display">
                  {user.name?.slice(0, 1).toUpperCase() || "W"}
                </span>
              ) : (
                <UserRound aria-hidden="true" size={17} />
              )}
            </button>

            {accountOpen && (
              <div
                className={cn(
                  "absolute top-[calc(100%+10px)] right-0 w-60 overflow-hidden rounded-2xl border p-2 shadow-[0_24px_70px_-20px_var(--night)] backdrop-blur-2xl",
                  light
                    ? "border-border bg-night/90 text-ivory"
                    : "border-border bg-surface/95 text-ivory"
                )}
                role="menu"
              >
                {user ? (
                  <>
                    <div className="px-3 pt-1.5 pb-2.5 text-ivory">
                      <p className="truncate text-[13px] font-semibold">
                        {user.name || "My account"}
                      </p>
                      <p className="truncate text-[11px] text-lavender">
                        {user.email}
                      </p>
                    </div>
                    <Link
                      className={menuItem}
                      href={roleDashboard(role)}
                      onClick={closeMenus}
                      role="menuitem"
                    >
                      <LayoutDashboard aria-hidden="true" size={15} />
                      Dashboard
                    </Link>
                    <Link
                      className={menuItem}
                      href="/profile"
                      onClick={closeMenus}
                      role="menuitem"
                    >
                      <Settings aria-hidden="true" size={15} />
                      Profile settings
                    </Link>
                    <button
                      className={cn(
                        menuItem,
                        "hover:bg-error/10 hover:text-error"
                      )}
                      onClick={handleSignOut}
                      role="menuitem"
                      type="button"
                    >
                      <LogOut aria-hidden="true" size={15} />
                      Sign out
                    </button>
                  </>
                ) : (
                  <>
                    <p className="px-3 pt-1.5 pb-1 text-[10px] font-semibold tracking-[0.16em] text-lavender uppercase">
                      Your account
                    </p>
                    <Link
                      className={menuItem}
                      href="/sign-in"
                      onClick={closeMenus}
                      role="menuitem"
                    >
                      Sign in
                    </Link>
                    <Link
                      className={menuItem}
                      href="/sign-up"
                      onClick={closeMenus}
                      role="menuitem"
                    >
                      Create an account
                      <ArrowUpRight
                        aria-hidden="true"
                        className="ml-auto"
                        size={14}
                      />
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          <button
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            className={cn(
              "grid size-10 place-items-center rounded-full transition-colors duration-300 md:hidden",
              light
                ? "text-ivory hover:bg-ivory/10"
                : "text-ivory hover:bg-lavender/10"
            )}
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            {menuOpen ? (
              <X aria-hidden="true" size={21} />
            ) : (
              <Menu aria-hidden="true" size={21} />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          className={cn(
            "absolute inset-x-0 top-full border-t px-5 pt-2 pb-6 md:hidden",
            light
              ? "border-border bg-night/95 text-ivory backdrop-blur-2xl"
              : "border-border bg-surface text-ivory"
          )}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {navLinks.map(({ href, label }) => (
              <Link
                className={cn(
                  "border-b py-3.5 text-sm font-medium border-border"
                )}
                href={href}
                key={href}
                onClick={closeMenus}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 flex flex-col gap-0.5">
            {user ? (
              <>
                <Link
                  className={menuItem}
                  href={roleDashboard(role)}
                  onClick={closeMenus}
                >
                  <LayoutDashboard aria-hidden="true" size={15} />
                  Dashboard
                </Link>
                <Link className={menuItem} href="/profile" onClick={closeMenus}>
                  <Settings aria-hidden="true" size={15} />
                  Profile settings
                </Link>
                <button
                  className={cn(menuItem, "hover:bg-error/10 hover:text-error")}
                  onClick={handleSignOut}
                  type="button"
                >
                  <LogOut aria-hidden="true" size={15} />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link className={menuItem} href="/sign-in" onClick={closeMenus}>
                  Sign in
                </Link>
                <Link className={menuItem} href="/sign-up" onClick={closeMenus}>
                  Create an account
                  <ArrowUpRight
                    aria-hidden="true"
                    className="ml-auto"
                    size={14}
                  />
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
