"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useRef, useState } from "react"
import { ArrowLeft, ArrowUpRight, Camera, ShieldCheck } from "lucide-react"
import { toast } from "@/components/toast"
import { useSession } from "@/lib/auth-client"
import { apiRequest } from "@/lib/wedplan"

export default function ProfilePage() {
    const { data: session, isPending } = useSession()
    const router = useRouter()

    useEffect(() => {
        if (isPending) return
        if (!session?.user) {
            router.replace("/sign-in?next=%2Fprofile")
        }
    }, [isPending, router, session?.user])

    if (isPending || !session?.user) {
        return <main className="page-loading"><span className="loader" />Opening your profile…</main>
    }

    return (
        <ProfileEditor
            user={{
                name: session.user.name || "",
                email: session.user.email,
                image: session.user.image || "",
                role: session.user.role || "customer",
                businessName: "businessName" in session.user && typeof session.user.businessName === "string" ? session.user.businessName : "",
            }}
        />
    )
}

function ProfileEditor({
    user,
}: {
    user: { name: string; email: string; image: string; role: string; businessName: string }
}) {
    const router = useRouter()
    const { refetch: refreshSession } = useSession()
    const [name, setName] = useState(user.name)
    const [image, setImage] = useState(user.image)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [businessName, setBusinessName] = useState(user.businessName)
    const [saving, setSaving] = useState(false)
    const imageFileInput = useRef<HTMLInputElement>(null)

    async function saveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSaving(true)
        try {
            let profileImage = image
            if (imageFile) {
                const formData = new FormData()
                formData.append("image", imageFile)
                const uploaded = await apiRequest<{ url: string }>("/api/uploads/images", {
                    method: "POST",
                    body: formData,
                })
                profileImage = uploaded.url
            }
            await apiRequest("/api/profile", {
                method: "PATCH",
                body: JSON.stringify({ name, image: profileImage, ...(user.role === "vendor" ? { businessName } : {}) }),
            })
            await refreshSession({ query: { disableCookieCache: true } })
            if (imageFile) {
                setImage("")
                if (imageFileInput.current) imageFileInput.current.value = ""
            }
            setImageFile(null)
            toast("Your profile has been updated.")
            router.refresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update your profile.", "error")
        } finally {
            setSaving(false)
        }
    }

    return (
        <main className="profile-page">
            <Link className="back-link" href="/dashboard"><ArrowLeft size={15} /> Back to your dashboard</Link>
            <div className="profile-heading"><span className="eyebrow">The details that feel like you</span><h1>Profile settings</h1><p>Keep your account up to date. Your role and membership are managed separately.</p></div>
            <section className="profile-panel">
                <div className="profile-panel-title"><span className="profile-icon"><Camera size={19} /></span><div><h2>Your information</h2><p>These details help people know who they&apos;re working with.</p></div></div>
                <form className="stack-form" onSubmit={saveProfile}>
                    <label>Full name<input autoComplete="name" maxLength={100} onChange={(event) => setName(event.target.value)} required value={name} /></label>
                    <label>Email address<input disabled value={user.email} /></label>
                    {user.role === "vendor" && <label>Business name<input maxLength={120} onChange={(event) => setBusinessName(event.target.value)} placeholder="Your studio or business" value={businessName} /></label>}
                    <label>Profile image URL<input onChange={(event) => { setImage(event.target.value); setImageFile(null) }} placeholder="https://…" type="url" value={image} /></label>
                    {user.role !== "admin" && <label>Upload a new profile photo <span className="optional-label">Optional · 5 MB max</span><input accept="image/*" onChange={(event) => setImageFile(event.target.files?.[0] || null)} ref={imageFileInput} type="file" /></label>}
                    <div className="profile-role">
                        <ShieldCheck size={17} /><span>Your account type: <strong>{user.role === "vendor" ? "Wedding professional" : user.role === "admin" ? "Administrator" : "Customer"}</strong>. To keep your account safe, role and Premium access cannot be changed here.</span>
                    </div>
                    <div className="form-actions"><button className="button button-dark" disabled={saving} type="submit">{saving ? "Saving…" : "Save changes"} <ArrowUpRight size={16} /></button></div>
                </form>
            </section>
        </main>
    )
}
