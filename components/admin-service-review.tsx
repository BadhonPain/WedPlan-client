"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useState } from "react"
import {
    ArrowLeft,
    BadgeCheck,
    CalendarDays,
    Check,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Pause,
    Play,
    Store,
    Trash2,
    X,
} from "lucide-react"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { StatusPill } from "@/components/status-pill"
import { toast } from "@/components/toast"
import { useSession } from "@/lib/auth-client"
import { apiRequest, formatDate, formatPrice, type Service } from "@/lib/wedplan"

const statusCopy: Record<string, string> = {
    pending: "This submission is waiting for a decision. Approving it publishes the listing to the marketplace for customers to find.",
    approved: "This listing is live on the marketplace. Pause it whenever you need to hide it without deleting the submission.",
    rejected: "This submission is hidden from customers. Approving it will publish the listing again.",
}

export function AdminServiceReview({ id }: { id: string }) {
    const { data: session, isPending } = useSession()
    const router = useRouter()
    const isAdmin = session?.user?.role === "admin"
    const [service, setService] = useState<Service | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [activeImage, setActiveImage] = useState(0)
    const [busy, setBusy] = useState("")
    const [confirmDelete, setConfirmDelete] = useState(false)
    const [deleting, setDeleting] = useState(false)

    useEffect(() => {
        if (isPending) return
        if (!session?.user) {
            router.replace(`/sign-in?next=${encodeURIComponent(`/dashboard/admin/services/${id}`)}`)
            return
        }
        if (session.user.role !== "admin") router.replace("/dashboard")
    }, [id, isPending, router, session?.user])

    const load = useCallback(async (showLoader = true) => {
        if (showLoader) setLoading(true)
        setError("")
        try {
            const result = await apiRequest<{ services: Service[] }>("/api/admin/services")
            const match = result.services.find((item) => item._id === id)
            if (!match) throw new Error("We couldn't find this submission. It may have been removed already.")
            setService(match)
            setActiveImage(0)
        } catch (cause) {
            if (showLoader) setError(cause instanceof Error ? cause.message : "Could not open this submission.")
        } finally {
            if (showLoader) setLoading(false)
        }
    }, [id])

    useEffect(() => {
        if (isPending || !isAdmin) return
        // The review loads from the API before it changes dashboard state.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load()
    }, [isAdmin, isPending, load])

    async function updateService(updates: Record<string, unknown>) {
        if (!service) return
        setBusy(typeof updates.status === "string" ? updates.status : "availability")
        try {
            await apiRequest(`/api/admin/services/${service._id}`, { method: "PATCH", body: JSON.stringify(updates) })
            toast(
                updates.status === "approved"
                    ? "Service approved and published."
                    : updates.status === "rejected"
                      ? "Service submission rejected."
                      : updates.isActive
                        ? "Listing resumed."
                        : "Listing paused.",
            )
            await load(false)
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update this service.", "error")
        } finally {
            setBusy("")
        }
    }

    async function removeService() {
        if (!service) return
        setDeleting(true)
        try {
            await apiRequest(`/api/admin/services/${service._id}`, { method: "DELETE" })
            toast("Service removed from the marketplace.")
            setConfirmDelete(false)
            router.push("/dashboard/admin/services")
            router.refresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not remove this service.", "error")
        } finally {
            setDeleting(false)
        }
    }

    if (isPending || loading) {
        return <div className="review-state"><span className="loader" />Opening the submission…</div>
    }

    if (!isAdmin) {
        return <div className="review-state">Taking you back to your dashboard…</div>
    }

    if (error || !service) {
        return (
            <section className="dashboard-panel review-state review-state-error">
                <span className="eyebrow">The details are hiding</span>
                <h1>We couldn&apos;t open that submission.</h1>
                <p>{error || "This service may have been removed from the marketplace."}</p>
                <div className="review-state-actions">
                    <button className="button button-dark" onClick={() => void load()} type="button">Try again</button>
                    <Link className="button button-outline" href="/dashboard/admin/services"><ArrowLeft size={16} /> Back to review services</Link>
                </div>
            </section>
        )
    }

    const images = service.images.length ? service.images : [""]
    const vendor = service.vendor
    const vendorName = vendor?.name || "Wedding professional"

    return (
        <article className="review-detail">
            <div className="review-detail-top">
                <Link className="button button-outline button-small review-back-button" href="/dashboard/admin/services"><ArrowLeft size={15} /> Review services</Link>
                <StatusPill value={service.status} />
            </div>

            <header className="review-detail-header">
                <span className="eyebrow">{service.status === "approved" ? "Approved listing" : service.status === "rejected" ? "Rejected submission" : "Submitted for review"}</span>
                <h1>{service.serviceName}</h1>
                <div className="review-detail-meta">
                    <span><Store size={14} /> {service.category}</span>
                    <span><MapPin size={14} /> {service.location || "Location not provided"}</span>
                    <span><CalendarDays size={14} /> Submitted {formatDate(service.createdAt)}</span>
                </div>
            </header>

            <div className="review-detail-grid">
                <div className="review-detail-main">
                    <section className="review-gallery">
                        <div
                            aria-label={service.serviceName}
                            className="review-gallery-main"
                            role="img"
                            style={images[activeImage] ? { backgroundImage: `url("${images[activeImage]}")` } : undefined}
                        >
                            {!images[activeImage] && <span className="image-placeholder">No image provided</span>}
                            {images.length > 1 && (
                                <>
                                    <button
                                        aria-label="Previous image"
                                        className="review-gallery-nav review-gallery-prev"
                                        onClick={() => setActiveImage((current) => (current - 1 + images.length) % images.length)}
                                        type="button"
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <button
                                        aria-label="Next image"
                                        className="review-gallery-nav review-gallery-next"
                                        onClick={() => setActiveImage((current) => (current + 1) % images.length)}
                                        type="button"
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                    <span className="review-gallery-count">{activeImage + 1} / {images.length}</span>
                                </>
                            )}
                        </div>
                        {service.images.length > 1 && (
                            <div className="review-gallery-thumbs">
                                {service.images.map((image, index) => (
                                    <button
                                        aria-label={`View image ${index + 1}`}
                                        aria-pressed={activeImage === index}
                                        className={activeImage === index ? "review-gallery-thumb review-gallery-thumb-selected" : "review-gallery-thumb"}
                                        key={`${image}-${index}`}
                                        onClick={() => setActiveImage(index)}
                                        style={{ backgroundImage: `url("${image}")` }}
                                        type="button"
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    <section className="review-card">
                        <h2>About this service</h2>
                        <p>{service.description || "The vendor hasn't added a description yet."}</p>
                    </section>

                    <section className="review-card review-facts">
                        <h2>At a glance</h2>
                        <dl>
                            <div><dt>Starting price</dt><dd>{formatPrice(service.price)}</dd></div>
                            <div><dt>Specialty</dt><dd>{service.category}</dd></div>
                            <div><dt>Service area</dt><dd>{service.location || "Not provided"}</dd></div>
                            <div><dt>Submitted</dt><dd>{formatDate(service.createdAt)}</dd></div>
                            <div><dt>Review status</dt><dd><StatusPill value={service.status} /></dd></div>
                            <div><dt>Marketplace listing</dt><dd>{service.isActive ? "Active" : "Paused"}</dd></div>
                        </dl>
                    </section>
                </div>

                <aside className="review-detail-side">
                    <section className="review-action-card">
                        <span className="eyebrow">Your decision</span>
                        <h2>{service.status === "approved" ? "Live on the marketplace" : service.status === "rejected" ? "Hidden from customers" : "Ready to review"}</h2>
                        <p>{statusCopy[service.status] || "Choose how this submission should appear on the marketplace."}</p>
                        <div className="review-action-buttons">
                            {service.status !== "approved" && (
                                <button className="button button-dark button-full" disabled={Boolean(busy)} onClick={() => void updateService({ status: "approved" })} type="button">
                                    <Check size={16} /> {busy === "approved" ? "Publishing…" : "Approve & publish"}
                                </button>
                            )}
                            {service.status !== "rejected" && (
                                <button className="button button-outline button-full" disabled={Boolean(busy)} onClick={() => void updateService({ status: "rejected" })} type="button">
                                    <X size={16} /> {busy === "rejected" ? "Updating…" : "Reject submission"}
                                </button>
                            )}
                            {service.status === "approved" && (
                                <button className="button button-outline button-full" disabled={Boolean(busy)} onClick={() => void updateService({ isActive: !service.isActive })} type="button">
                                    {service.isActive ? <Pause size={16} /> : <Play size={16} />}
                                    {busy === "availability" ? "Updating…" : service.isActive ? "Pause listing" : "Resume listing"}
                                </button>
                            )}
                        </div>
                        <button className="danger-action review-delete" onClick={() => setConfirmDelete(true)} type="button">
                            <Trash2 size={14} /> Delete service permanently
                        </button>
                    </section>

                    <section className="review-card review-vendor-card">
                        <span className="eyebrow">Submitted by</span>
                        <div className="review-vendor">
                            <span
                                className="avatar avatar-initial review-vendor-avatar"
                                style={vendor?.image ? { backgroundImage: `url("${vendor.image}")` } : undefined}
                            >
                                {!vendor?.image && (vendorName.charAt(0).toUpperCase() || "W")}
                            </span>
                            <div>
                                <strong>{vendorName}</strong>
                                {vendor?.isPremium && <small className="review-vendor-badge"><BadgeCheck size={12} /> Premium partner</small>}
                            </div>
                        </div>
                        <p>This listing belongs to a registered WedPlan vendor. Check the details above before making it visible to customers.</p>
                    </section>
                </aside>
            </div>

            <ConfirmDialog
                busy={deleting}
                confirmLabel="Delete service"
                description={<>This permanently removes <strong>{service.serviceName}</strong> and its images from the marketplace. This action cannot be undone.</>}
                icon={Trash2}
                onCancel={() => setConfirmDelete(false)}
                onConfirm={() => void removeService()}
                open={confirmDelete}
                title="Delete this service?"
                tone="danger"
            />
        </article>
    )
}
