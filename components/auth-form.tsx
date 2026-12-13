"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useState } from "react"
import { ArrowLeft, ArrowUpRight, Eye, EyeOff, Heart, ShieldCheck } from "lucide-react"
import { authClient } from "@/lib/auth-client"
import { apiRequest, roleDashboard } from "@/lib/wedplan"
import { ProfilePhotoPicker } from "@/components/profile-photo-picker"
import { toast } from "@/components/toast"

export function AuthForm({
    mode,
    defaultRole = "customer",
    returnTo,
}: {
    mode: "sign-in" | "sign-up"
    defaultRole?: "customer" | "vendor"
    returnTo?: string
}) {
    const router = useRouter()
    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState<"customer" | "vendor">(defaultRole)
    const [profileImage, setProfileImage] = useState<File | null>(null)
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const isSignUp = mode === "sign-up"
    const safeReturnTo = returnTo && /^\/(?![\\/])/.test(returnTo) ? returnTo : undefined
    const switchHref = safeReturnTo
        ? `${isSignUp ? "/sign-in" : "/sign-up"}?next=${encodeURIComponent(safeReturnTo)}`
        : isSignUp
          ? "/sign-in"
          : "/sign-up"

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setError("")
        if (isSignUp && !/^(?=.*[a-z])(?=.*[A-Z]).{6,}$/.test(password)) {
            setError("Use at least 6 characters, including one uppercase and one lowercase letter.")
            return
        }

        setLoading(true)
        try {
            const result = isSignUp
                ? await authClient.signUp.email({
                      name: name.trim(),
                      email: email.trim(),
                      password,
                      role,
                  })
                : await authClient.signIn.email({
                      email: email.trim(),
                      password,
                  })

            if (result.error) {
                throw new Error(result.error.message || "We couldn't complete your request.")
            }
            if (isSignUp && profileImage) {
                try {
                    const formData = new FormData()
                    formData.append("image", profileImage)
                    const uploaded = await apiRequest<{ url: string }>("/api/uploads/images", {
                        method: "POST",
                        body: formData,
                    })
                    await apiRequest("/api/profile", {
                        method: "PATCH",
                        body: JSON.stringify({ image: uploaded.url }),
                    })
                } catch (cause) {
                    toast(
                        cause instanceof Error ? `Account created, but the profile photo could not be uploaded: ${cause.message}` : "Account created, but the profile photo could not be uploaded.",
                        "error",
                    )
                }
            }
            const accountRole = result.data?.user?.role
            router.push(safeReturnTo || roleDashboard(accountRole))
            router.refresh()
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    async function handleGoogleSignIn() {
        setError("")
        setLoading(true)
        try {
            const result = await authClient.signIn.social({
                provider: "google",
                callbackURL: safeReturnTo || "/dashboard",
                ...(isSignUp ? { additionalData: { role } } : {}),
            })
            if (result.error) throw new Error(result.error.message || "Google sign in failed.")
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Google sign in failed.")
            setLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-story">
                <Link className="auth-back" href="/"><ArrowLeft size={16} /> Back to WedPlan</Link>
                <span className="auth-story-kicker"><Heart size={15} /> A softer way to plan</span>
                <h1>{isSignUp ? <>Good things<br />start <em>here.</em></> : <>Welcome back<br />to <em>your people.</em></>}</h1>
                <p>{isSignUp
                    ? "Whether you're planning a celebration or creating the moments, there’s a place for you at WedPlan."
                    : "Pick up right where you left off. Your plans, your people, and all the good details are waiting."
                }</p>
                <div className="auth-story-note"><ShieldCheck size={18} /><span><strong>Thoughtful people, thoughtfully protected.</strong><small>Every account belongs to a customer or wedding professional.</small></span></div>
                <div aria-hidden="true" className="auth-story-flower">✳</div>
            </section>

            <section className="auth-panel">
                <Link className="auth-back-mobile" href="/"><ArrowLeft size={16} /> Back to WedPlan</Link>
                <div className="auth-panel-heading">
                    <span className="eyebrow">{isSignUp ? "Your next chapter" : "Your WedPlan account"}</span>
                    <h2>{isSignUp ? "Create your account" : "Sign in to WedPlan"}</h2>
                    <p>{isSignUp ? "A few details, then we’ll get planning." : "We’re glad you’re back."}</p>
                </div>

                <form className="stack-form auth-form" onSubmit={handleSubmit}>
                    {isSignUp && (
                        <>
                            <fieldset className="role-picker">
                                <legend>I&apos;m here as a…</legend>
                                <label className={role === "customer" ? "role-option role-selected" : "role-option"}>
                                    <input checked={role === "customer"} name="role" onChange={() => setRole("customer")} type="radio" value="customer" />
                                    <span><strong>Customer</strong><small>Planning my celebration</small></span>
                                </label>
                                <label className={role === "vendor" ? "role-option role-selected" : "role-option"}>
                                    <input checked={role === "vendor"} name="role" onChange={() => setRole("vendor")} type="radio" value="vendor" />
                                    <span><strong>Wedding pro</strong><small>Growing my business</small></span>
                                </label>
                            </fieldset>
                            <label>Full name<input autoComplete="name" onChange={(event) => setName(event.target.value)} placeholder="Your name" required value={name} /></label>
                        </>
                    )}
                    <label>Email address<input autoComplete="email" onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" required type="email" value={email} /></label>
                    <label>
                        Password
                        <span className="password-input">
                            <input autoComplete={isSignUp ? "new-password" : "current-password"} minLength={isSignUp ? 6 : undefined} onChange={(event) => setPassword(event.target.value)} placeholder={isSignUp ? "At least 6 characters" : "Your password"} required type={showPassword ? "text" : "password"} value={password} />
                            <button aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)} type="button">
                                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                            </button>
                        </span>
                    </label>
                    {isSignUp && (
                        <ProfilePhotoPicker
                            file={profileImage}
                            id="signup-profile-photo"
                            name={name}
                            onFileChange={setProfileImage}
                        />
                    )}
                    {error && <p className="form-error" role="alert">{error}</p>}
                    <button className="button button-dark button-full auth-submit" disabled={loading} type="submit">
                        {loading ? "One moment…" : isSignUp ? "Create my account" : "Sign in"} <ArrowUpRight size={17} />
                    </button>
                </form>

                <div className="auth-divider"><span />or continue with<span /></div>
                <button className="button button-google button-full" disabled={loading} onClick={handleGoogleSignIn} type="button">
                    <GoogleMark /> Continue with Google
                </button>
                <p className="auth-switch">
                    {isSignUp ? "Already have an account?" : "New around here?"}{" "}
                    <Link href={switchHref}>
                        {isSignUp ? "Sign in" : "Create an account"}
                    </Link>
                </p>
                <p className="auth-terms">By continuing, you agree to keep things kind and your account details up to date.</p>
            </section>
        </main>
    )
}

function GoogleMark() {
    return (
        <svg aria-hidden="true" className="google-mark" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.75 3.27-8.1Z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z" fill="#34A853" />
            <path d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z" fill="#FBBC05" />
            <path d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.03 14.97 1 12 1a11 11 0 0 0-9.85 6.05l3.69 2.84C6.71 7.29 9.14 5.36 12 5.36Z" fill="#EA4335" />
        </svg>
    )
}
