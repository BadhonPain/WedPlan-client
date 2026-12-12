"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef, useState } from "react"
import {
  ArrowUpRight,
  Heart,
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
      ? "border-white/30 bg-white/10 text-white hover:border-white/60 hover:bg-white/20"
      : "border-[#365044]/25 bg-white text-[#243026] hover:border-[#365044]/50 hover:bg-[#f4f2ec]"
  )

  const menuItem = cn(
    "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors",
    light
      ? "text-white/80 hover:bg-white/10 hover:text-white"
      : "text-[#4c554c] hover:bg-[#f0eee8] hover:text-[#242a24]"
  )

  return (
    <header
      className={cn(
        "z-50 w-full transition-[background-color,border-color,box-shadow] duration-500",
        pathname === "/" ? "fixed inset-x-0 top-0" : "sticky top-0",
        pathname === "/"
          ? scrolled
            ? "border-b border-white/10 bg-[#080808]/70 text-white backdrop-blur-xl"
            : "border-b border-transparent bg-transparent text-white"
          : "border-b border-[#e7e4dc] bg-[#faf9f6]/92 text-[#242a24] backdrop-blur-xl"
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
            <span className="grid size-9 place-items-center rounded-full bg-[#365044] text-white ring-1 ring-white/25 transition-transform duration-300 group-hover:scale-105">
              <Heart aria-hidden="true" size={16} strokeWidth={2.2} />
            </span>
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
                  "absolute top-[calc(100%+10px)] right-0 w-60 overflow-hidden rounded-2xl border p-2 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.55)] backdrop-blur-2xl",
                  light
                    ? "border-white/15 bg-[#0d0d0d]/85 text-white"
                    : "border-[#e7e4dc] bg-white text-[#242a24]"
                )}
                role="menu"
              >
                {user ? (
                  <>
                    <div
                      className={cn(
                        "px-3 pt-1.5 pb-2.5",
                        light ? "text-white" : "text-[#242a24]"
                      )}
                    >
                      <p className="truncate text-[13px] font-semibold">
                        {user.name || "My account"}
                      </p>
                      <p
                        className={cn(
                          "truncate text-[11px]",
                          light ? "text-white/50" : "text-[#777a71]"
                        )}
                      >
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
                        light
                          ? "hover:bg-red-400/10 hover:text-red-200"
                          : "hover:bg-red-50 hover:text-red-700"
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
                    <p
                      className={cn(
                        "px-3 pt-1.5 pb-1 text-[10px] font-semibold tracking-[0.16em] uppercase",
                        light ? "text-white/40" : "text-[#9a9b91]"
                      )}
                    >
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
                ? "text-white hover:bg-white/10"
                : "text-[#242a24] hover:bg-[#f0eee8]"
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
              ? "border-white/10 bg-[#080808]/92 text-white backdrop-blur-2xl"
              : "border-[#e7e4dc] bg-[#faf9f6] text-[#242a24]"
          )}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col">
            {navLinks.map(({ href, label }) => (
              <Link
                className={cn(
                  "border-b py-3.5 text-sm font-medium",
                  light ? "border-white/10" : "border-[#eae7df]"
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
                  className={cn(
                    menuItem,
                    light
                      ? "hover:bg-red-400/10 hover:text-red-200"
                      : "hover:bg-red-50 hover:text-red-700"
                  )}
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
