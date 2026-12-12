"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useEffect, useState } from "react"
import { ArrowLeft, ArrowUpRight, BadgeCheck, CalendarDays, Check, MapPin, ShieldCheck } from "lucide-react"
import { useSession } from "@/lib/auth-client"
import { apiRequest, formatPrice, type Service } from "@/lib/wedplan"
import { toast } from "@/components/toast"

export function ServiceDetails({ id }: { id: string }) {
    const { data: session, isPending } = useSession()
    const router = useRouter()
    const [service, setService] = useState<Service | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [selectedImage, setSelectedImage] = useState(0)
    const [bookingOpen, setBookingOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [eventDate, setEventDate] = useState("")
    const [eventLocation, setEventLocation] = useState("")
    const [message, setMessage] = useState("")
    const role = session?.user?.role

    useEffect(() => {
        if (isPending) return
        if (!session?.user) {
            router.replace(`/sign-in?next=${encodeURIComponent(`/services/${id}`)}`)
            return
        }

        let active = true
        apiRequest<{ service: Service }>(`/api/services/${encodeURIComponent(id)}`)
            .then(({ service: result }) => {
                if (active) setService(result)
            })
            .catch((cause: Error) => {
                if (active) setError(cause.message)
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [id, isPending, router, session?.user])

    async function submitBooking(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!service) return
        setSubmitting(true)
        try {
            await apiRequest("/api/bookings", {
                method: "POST",
                body: JSON.stringify({
                    serviceId: service._id,
                    eventDate,
                    eventLocation,
                    message,
                }),
            })
            toast("Your booking request has been sent.")
            setBookingOpen(false)
            setEventDate("")
            setEventLocation("")
            setMessage("")
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not send your booking request.", "error")
        } finally {
            setSubmitting(false)
        }
    }

    if (isPending || loading) {
        return <main className="page-loading"><span className="loader" />Opening the details…</main>
    }
    if (!session?.user) {
        return <main className="page-loading">Taking you to sign in…</main>
    }
    if (error || !service) {
        return (
            <main className="error-page">
                <span className="eyebrow">The details are hiding</span>
                <h1>We couldn&apos;t find that service.</h1>
                <p>{error || "This service may have been removed or is no longer available."}</p>
                <Link className="button button-dark" href="/services"><ArrowLeft size={16} /> Back to services</Link>
            </main>
        )
    }

    const images = service.images.length ? service.images : [""]
    const canBook = role === "customer" && service.vendor?.id !== session.user.id

    return (
        <main className="detail-page">
            <Link className="back-link" href="/services"><ArrowLeft size={15} /> All services</Link>
            <div className="detail-layout">
                <section>
                    <div className="detail-gallery">
                        <div
                            aria-label={service.serviceName}
                            className="detail-main-image"
                            role="img"
                            style={images[selectedImage] ? { backgroundImage: `url("${images[selectedImage]}")` } : undefined}
                        >
                            {!images[selectedImage] && <span className="image-placeholder">A little more lovely</span>}
                            {service.vendor?.isPremium && <span className="premium-label"><BadgeCheck size={14} /> WedPlan partner</span>}
                        </div>
                        {service.images.length > 1 && (
                            <div className="detail-thumbnails">
                                {service.images.map((image, index) => (
                                    <button
                                        aria-label={`View service image ${index + 1}`}
                                        aria-pressed={selectedImage === index}
                                        className={selectedImage === index ? "detail-thumbnail thumbnail-selected" : "detail-thumbnail"}
                                        key={image}
                                        onClick={() => setSelectedImage(index)}
                                        style={{ backgroundImage: `url("${image}")` }}
                                        type="button"
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="detail-description">
                        <span className="eyebrow">{service.category}</span>
                        <h1>{service.serviceName}</h1>
                        <span className="detail-location"><MapPin size={16} /> {service.location}</span>
                        <p>{service.description}</p>
                        <div className="detail-trust"><ShieldCheck size={18} /><span>Reviewed by WedPlan before going live</span></div>
                    </div>
                </section>

                <aside className="booking-card">
                    <span className="eyebrow">A good fit?</span>
                    <div className="detail-price">{formatPrice(service.price)}<small> / event</small></div>
                    <div className="vendor-profile">
                        {service.vendor?.image ? <img alt="" className="avatar" src={service.vendor.image} /> : <span className="avatar avatar-initial">{service.vendor?.name?.slice(0, 1) || "W"}</span>}
                        <span><small>Your wedding pro</small><strong>{service.vendor?.name || "Wedding professional"}</strong></span>
                        {service.vendor?.isPremium && <BadgeCheck aria-label="Premium WedPlan partner" className="vendor-check" size={18} />}
                    </div>
                    {canBook ? (
                        <button className="button button-dark button-full" onClick={() => setBookingOpen(!bookingOpen)} type="button">
                            {bookingOpen ? "Close request form" : "Ask about your date"} <ArrowUpRight size={17} />
                        </button>
                    ) : role === "vendor" && service.vendor?.id === session.user.id ? (
                        <p className="booking-notice">This is your service listing.</p>
                    ) : role === "customer" ? (
                        <p className="booking-notice">You can&apos;t request a booking from your own listing.</p>
                    ) : (
                        <p className="booking-notice">Booking requests are for customer accounts.</p>
                    )}
                    {bookingOpen && canBook && (
                        <form className="stack-form booking-form" onSubmit={submitBooking}>
                            <label>Event date<input min={new Date().toISOString().slice(0, 10)} onChange={(event) => setEventDate(event.target.value)} required type="date" value={eventDate} /></label>
                            <label>Event location<input onChange={(event) => setEventLocation(event.target.value)} placeholder="City, venue, or neighborhood" required value={eventLocation} /></label>
                            <label>A note for the vendor<textarea maxLength={2000} onChange={(event) => setMessage(event.target.value)} placeholder="Tell them a little about your plans…" rows={4} value={message} /></label>
                            <button className="button button-dark button-full" disabled={submitting} type="submit">
                                {submitting ? "Sending request…" : "Send booking request"} <CalendarDays size={16} />
                            </button>
                        </form>
                    )}
                    <div className="booking-assurance"><Check size={15} /> No payment until you book directly with your vendor</div>
                    <Link className="text-link detail-back-link" href="/services">Keep exploring <ArrowUpRight size={15} /></Link>
                </aside>
            </div>
        </main>
    )
}
