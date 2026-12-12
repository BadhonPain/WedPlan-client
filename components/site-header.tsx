"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowUpRight, Heart, Menu, X } from "lucide-react"
import { authClient, useSession } from "@/lib/auth-client"
import { roleDashboard } from "@/lib/wedplan"
import { toast } from "@/components/toast"

export function SiteHeader() {
    const { data: session } = useSession()
    const router = useRouter()
    const [menuOpen, setMenuOpen] = useState(false)
    const user = session?.user
    const role = "role" in (user || {}) ? user?.role : undefined

    async function handleSignOut() {
        try {
            await authClient.signOut()
            setMenuOpen(false)
            router.push("/")
            router.refresh()
            toast("You have been signed out.")
        } catch {
            toast("Could not sign out. Please try again.", "error")
        }
    }

    return (
        <header className="site-header">
            <div className="header-inner">
                <Link aria-label="WedPlan home" className="brand" href="/">
                    <span className="brand-mark"><Heart aria-hidden="true" size={18} /></span>
                    <span>
                        <strong>WedPlan</strong>
                        <small>WEDDING MARKETPLACE</small>
                    </span>
                </Link>
                <button
                    aria-expanded={menuOpen}
                    aria-label={menuOpen ? "Close navigation" : "Open navigation"}
                    className="mobile-menu-button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    type="button"
                >
                    {menuOpen ? <X size={21} /> : <Menu size={21} />}
                </button>
                <nav aria-label="Main navigation" className={menuOpen ? "main-nav nav-open" : "main-nav"}>
                    <Link href="/" onClick={() => setMenuOpen(false)}>Home</Link>
                    <Link href="/services" onClick={() => setMenuOpen(false)}>Browse services</Link>
                    {user ? (
                        <div className="nav-account">
                            <Link className="nav-user" href={roleDashboard(role)}>
                                {user.image ? (
                                    <img alt="" className="avatar" src={user.image} />
                                ) : (
                                    <span className="avatar avatar-initial">{user.name?.slice(0, 1) || "W"}</span>
                                )}
                                <span className="nav-user-name">{user.name || "My account"}</span>
                            </Link>
                            <Link className="nav-account-link" href="/profile">Profile settings</Link>
                            <button className="nav-account-link" onClick={handleSignOut} type="button">Sign out</button>
                        </div>
                    ) : (
                        <div className="nav-actions">
                            <Link className="nav-signin" href="/sign-in" onClick={() => setMenuOpen(false)}>Sign in</Link>
                            <Link className="button button-dark button-small" href="/sign-up" onClick={() => setMenuOpen(false)}>
                                Get started <ArrowUpRight aria-hidden="true" size={15} />
                            </Link>
                        </div>
                    )}
                </nav>
            </div>
        </header>
    )
}
