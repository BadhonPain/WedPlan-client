"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react"
import {
    ArrowUpRight,
    BadgeCheck,
    Ban,
    CalendarDays,
    Check,
    CircleDollarSign,
    ClipboardList,
    Crown,
    LayoutDashboard,
    LogOut,
    MapPin,
    Plus,
    Settings2,
    ShieldCheck,
    Store,
    Trash2,
    Users,
    X,
} from "lucide-react"
import { AdminServiceReview } from "@/components/admin-service-review"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { ServicePhotoPicker } from "@/components/service-photo-picker"
import { StatusPill } from "@/components/status-pill"
import { toast } from "@/components/toast"
import { authClient, useSession } from "@/lib/auth-client"
import { apiRequest, formatDate, formatPrice, serviceCategories, type Booking, type Service, type UserProfile } from "@/lib/wedplan"

type Summary = Record<string, number | string>
type Transaction = {
    _id: string
    vendorId: string
    plan: string
    amount: number
    currency: string
    status: string
    createdAt: string
    vendor?: { name: string; businessName?: string; email: string }
}

const navigation = {
    vendor: [
        { section: "overview", label: "Overview", icon: LayoutDashboard },
        { section: "services", label: "My services", icon: Store },
        { section: "bookings", label: "Booking requests", icon: CalendarDays },
        { section: "subscription", label: "Subscription", icon: Crown },
    ],
    customer: [
        { section: "overview", label: "Overview", icon: LayoutDashboard },
        { section: "bookings", label: "My bookings", icon: CalendarDays },
    ],
    admin: [
        { section: "overview", label: "Overview", icon: LayoutDashboard },
        { section: "users", label: "Manage users", icon: Users },
        { section: "services", label: "Review services", icon: Store },
        { section: "transactions", label: "Transactions", icon: CircleDollarSign },
    ],
}

const titles: Record<string, string> = {
    overview: "A little overview",
    services: "Your services",
    bookings: "Booking requests",
    subscription: "Your plan",
    users: "Your community",
    transactions: "Platform transactions",
}

export function Dashboard({ segments }: { segments: string[] }) {
    const { data: session, isPending } = useSession()
    const router = useRouter()
    const role = session?.user?.role || "customer"
    const root = role ? `/dashboard/${role}` : "/dashboard"
    const currentArea = segments[0]
    const section = segments[1] || "overview"
    const detailId = segments[2]
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")
    const [summary, setSummary] = useState<Summary>({})
    const [services, setServices] = useState<Service[]>([])
    const [bookings, setBookings] = useState<Booking[]>([])
    const [users, setUsers] = useState<UserProfile[]>([])
    const [transactions, setTransactions] = useState<Transaction[]>([])
    const [search, setSearch] = useState("")
    const [roleFilter, setRoleFilter] = useState("")
    const [serviceSearch, setServiceSearch] = useState("")
    const [serviceStatus, setServiceStatus] = useState("")

    const loadData = useCallback(async () => {
        if (!role) return
        await Promise.resolve()
        setLoading(true)
        setError("")
        try {
            if (section === "overview") {
                const result = await apiRequest<{ summary: Summary }>("/api/dashboard/summary")
                setSummary(result.summary)
            } else if (role === "vendor" && section === "services") {
                const result = await apiRequest<{ services: Service[] }>("/api/vendor/services")
                setServices(result.services)
            } else if ((role === "vendor" || role === "customer") && section === "bookings") {
                const result = await apiRequest<{ bookings: Booking[] }>("/api/bookings")
                setBookings(result.bookings)
            } else if (role === "admin" && section === "users") {
                const params = new URLSearchParams()
                if (search.trim()) params.set("search", search.trim())
                if (roleFilter) params.set("role", roleFilter)
                const result = await apiRequest<{ users: UserProfile[] }>(`/api/admin/users?${params}`)
                setUsers(result.users)
            } else if (role === "admin" && section === "services" && !detailId) {
                const params = new URLSearchParams()
                if (serviceSearch.trim()) params.set("search", serviceSearch.trim())
                if (serviceStatus) params.set("status", serviceStatus)
                const result = await apiRequest<{ services: Service[] }>(`/api/admin/services?${params}`)
                setServices(result.services)
            } else if (role === "admin" && section === "transactions") {
                const result = await apiRequest<{ transactions: Transaction[] }>("/api/admin/transactions")
                setTransactions(result.transactions)
            }
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Could not load dashboard details.")
        } finally {
            setLoading(false)
        }
    }, [detailId, role, roleFilter, search, section, serviceSearch, serviceStatus])

    useEffect(() => {
        if (isPending) return
        if (!session?.user) {
            router.replace(`/sign-in?next=${encodeURIComponent("/dashboard")}`)
            return
        }
        if (currentArea !== role) {
            router.replace(root)
            return
        }
        const valid = navigation[role as keyof typeof navigation]?.some((item) => item.section === section)
        if (!valid) {
            router.replace(root)
            return
        }
        if (detailId && !(role === "admin" && section === "services")) {
            router.replace(root)
            return
        }
        // This loader resolves asynchronously before it changes dashboard state.
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void loadData()
    }, [currentArea, detailId, isPending, loadData, role, root, router, section, session?.user])

    const navItems = useMemo(() => role ? navigation[role as keyof typeof navigation] || [] : [], [role])

    if (isPending || !session?.user || currentArea !== role) {
        return <main className="page-loading"><span className="loader" />Opening your workspace…</main>
    }

    async function signOut() {
        try {
            await authClient.signOut()
            router.push("/")
            router.refresh()
        } catch {
            toast("Could not sign out. Please try again.", "error")
        }
    }

    return (
        <main className="dashboard-page">
            <aside className="dashboard-sidebar">
                <div className="dashboard-profile">
                    {session.user.image ? (
                        <img alt="" className="avatar dashboard-avatar" src={session.user.image} />
                    ) : (
                        <span className="avatar dashboard-avatar avatar-initial">{session.user.name?.slice(0, 1) || "W"}</span>
                    )}
                    <span><strong>{session.user.name}</strong><small>{role === "admin" ? "Platform admin" : role === "vendor" ? "Wedding professional" : "Wedding customer"}</small></span>
                </div>
                <span className="sidebar-label">YOUR WORKSPACE</span>
                <nav aria-label="Dashboard navigation" className="dashboard-nav">
                    {navItems.map(({ section: itemSection, label, icon: Icon }) => (
                        <Link
                            aria-current={section === itemSection ? "page" : undefined}
                            className={section === itemSection ? "dashboard-nav-link dashboard-nav-active" : "dashboard-nav-link"}
                            href={`${root}${itemSection === "overview" ? "" : `/${itemSection}`}`}
                            key={itemSection}
                        >
                            <Icon size={17} /> {label} {section === itemSection && <span className="nav-active-dot" />}
                        </Link>
                    ))}
                </nav>
                <div className="sidebar-bottom">
                    <Link className="dashboard-nav-link" href="/profile"><Settings2 size={17} /> Profile settings</Link>
                    <Link className="dashboard-nav-link" href="/services"><ArrowUpRight size={17} /> Browse marketplace</Link>
                    <button className="dashboard-nav-link sidebar-signout" onClick={signOut} type="button"><LogOut size={17} /> Sign out</button>
                </div>
                <div className="sidebar-note"><ShieldCheck size={17} /><span>Your account is protected and your plans are yours.</span></div>
            </aside>

            <section className="dashboard-main">
                <header className="dashboard-topbar">
                    <div><span className="eyebrow">{role === "admin" ? "WedPlan administration" : role === "vendor" ? "Your business, beautifully" : "Your celebration"}</span><h1>{role === "admin" && section === "services" ? (detailId ? "Service review" : "Review services") : titles[section]}</h1></div>
                    {role === "vendor" && section === "services" && (
                        <a className="button button-dark" href="#add-service"><Plus size={17} /> Add a service</a>
                    )}
                    {section === "overview" && <Link className="dashboard-top-link" href="/profile">Edit your profile <ArrowUpRight size={16} /></Link>}
                </header>

                {error && <div className="dashboard-error" role="alert">{error}<button onClick={() => void loadData()} type="button">Try again</button></div>}
                {loading ? (
                    <div className="dashboard-loading"><span className="loader" />Getting things ready…</div>
                ) : (
                    <>
                        {section === "overview" && <Overview role={role} summary={summary} />}
                        {role === "vendor" && section === "services" && (
                            <VendorServices services={services} onRefresh={loadData} />
                        )}
                        {section === "bookings" && (role === "vendor" || role === "customer") && (
                            <BookingList bookings={bookings} mode={role} onRefresh={loadData} />
                        )}
                        {role === "vendor" && section === "subscription" && (
                            <Subscription user={{ subscriptionPlan: session.user.subscriptionPlan === "premium" ? "premium" : "free" }} />
                        )}
                        {role === "admin" && section === "users" && (
                            <AdminUsers
                                onRefresh={loadData}
                                onRoleFilter={setRoleFilter}
                                onSearch={setSearch}
                                roleFilter={roleFilter}
                                search={search}
                                users={users}
                            />
                        )}
                        {role === "admin" && section === "services" && (
                            detailId ? (
                                <AdminServiceReview id={detailId} />
                            ) : (
                                <AdminServices
                                    onRefresh={loadData}
                                    onSearch={setServiceSearch}
                                    onStatusChange={setServiceStatus}
                                    search={serviceSearch}
                                    services={services}
                                    status={serviceStatus}
                                />
                            )
                        )}
                        {role === "admin" && section === "transactions" && (
                            <AdminTransactions transactions={transactions} />
                        )}
                    </>
                )}
            </section>
        </main>
    )
}

function Overview({ role, summary }: { role?: string; summary: Summary }) {
    const values: Array<[string, number | string, string, typeof LayoutDashboard]> =
        role === "vendor"
            ? [
                  ["Services listed", summary.totalServices || 0, "Across your wedding specialties", Store],
                  ["Active services", summary.activeServices || 0, "Approved and visible to couples", BadgeCheck],
                  ["Requests to review", summary.pendingBookings || 0, "Waiting for your response", CalendarDays],
                  ["Accepted bookings", summary.acceptedBookings || 0, "Plans taking shape with couples", Check],
                  ["Your plan", summary.subscriptionPlan || "free", "Manage your vendor membership", Crown],
              ]
            : role === "customer"
              ? [
                    ["All requests", summary.totalBookings || 0, "Your wedding conversations", ClipboardList],
                    ["Awaiting a reply", summary.pendingBookings || 0, "Requests with vendors", CalendarDays],
                    ["Accepted", summary.acceptedBookings || 0, "Lovely plans taking shape", Check],
                    ["Not available", summary.rejectedBookings || 0, "Requests with a response", X],
                ]
              : [
                    ["Registered users", summary.totalUsers || 0, "All platform accounts", Users],
                    ["Wedding professionals", summary.vendors || 0, "Vendors on WedPlan", Store],
                    ["Customers", summary.customers || 0, "Couples planning their day", Users],
                    ["All services", summary.totalServices || 0, "Submitted across the marketplace", ClipboardList],
                    ["Services to review", summary.pendingServices || 0, "Waiting for approval", BadgeCheck],
                    ["Transactions", summary.totalTransactions || 0, "Verified Stripe records", CircleDollarSign],
                ]

    return (
        <div className="dashboard-overview">
            <div className={`stats-grid${role === "admin" ? " stats-grid-admin" : ""}`}>
                {values.map(([label, value, note, Icon]) => (
                    <article className="stat-card" key={label}>
                        <span className="stat-icon"><Icon size={18} /></span>
                        <span className="stat-label">{label}</span>
                        <strong className="stat-value">{value}</strong>
                        <small>{note}</small>
                    </article>
                ))}
            </div>
            <div className="welcome-panel">
                <div>
                    <span className="eyebrow">{role === "vendor" ? "For the people behind the moments" : role === "customer" ? "Good things are coming together" : "A healthy marketplace, one thoughtful choice at a time"}</span>
                    <h2>{role === "vendor" ? "Your next great booking starts with being found." : role === "customer" ? "Your celebration is coming together." : "Welcome to your WedPlan overview."}</h2>
                    <p>{role === "vendor" ? "Add services, keep your availability current, and take a moment to respond to new requests." : role === "customer" ? "Keep your requests close and explore thoughtful services to find the right people for your day." : "Review new services, look after your community, and keep an eye on platform activity."}</p>
                </div>
                <Link className="button button-dark" href={role === "vendor" ? "/dashboard/vendor/services" : role === "admin" ? "/dashboard/admin/services" : "/services"}>
                    {role === "vendor" ? "Manage services" : role === "admin" ? "Review services" : "Explore services"} <ArrowUpRight size={16} />
                </Link>
            </div>
            {role === "vendor" && (
                <div className="free-plan-note">
                    <Crown size={18} /><span><strong>Free plan</strong> includes up to three active services. Upgrade to keep growing whenever you&apos;re ready.</span><Link href="/dashboard/vendor/subscription">See plans <ArrowUpRight size={15} /></Link>
                </div>
            )}
        </div>
    )
}

function VendorServices({ services, onRefresh }: { services: Service[]; onRefresh: () => void }) {
    const [editing, setEditing] = useState<Service | null>(null)
    const [busy, setBusy] = useState("")
    async function updateService(service: Service, updates: Partial<Service>) {
        setBusy(service._id)
        try {
            await apiRequest(`/api/services/${service._id}`, { method: "PATCH", body: JSON.stringify(updates) })
            toast("Service updated.")
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update this service.", "error")
        } finally {
            setBusy("")
        }
    }
    async function deleteService(service: Service) {
        setBusy(service._id)
        try {
            await apiRequest(`/api/services/${service._id}`, { method: "DELETE" })
            toast("Service removed.")
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not remove this service.", "error")
        } finally {
            setBusy("")
        }
    }

    return (
        <div className="dashboard-stack">
            <section className="dashboard-panel" id="add-service">
                <div className="panel-heading"><div><span className="eyebrow">{editing ? "Make it just right" : "Share your work"}</span><h2>{editing ? "Update your service" : "Add a new service"}</h2><p>{editing ? "Keep your listing current for the couples finding you." : "Tell couples what you do and what makes your work special."}</p></div></div>
                <ServiceEditor
                    key={editing?._id || "new"}
                    onCancel={() => setEditing(null)}
                    onSaved={() => { setEditing(null); onRefresh() }}
                    service={editing || undefined}
                />
            </section>
            <section className="dashboard-panel">
                <div className="panel-heading"><div><span className="eyebrow">Your listings</span><h2>Everything you offer</h2></div><span className="subtle-count">{services.length} services</span></div>
                {services.length ? (
                    <div className="dashboard-service-list">
                        {services.map((service) => (
                            <article className="dashboard-service-row" key={service._id}>
                                <span className="dashboard-service-image" style={service.images[0] ? { backgroundImage: `url("${service.images[0]}")` } : undefined} />
                                <div className="dashboard-service-info"><strong>{service.serviceName}</strong><small>{service.category} · {formatPrice(service.price)}</small></div>
                                <StatusPill value={service.status} />
                                <div className="dashboard-row-actions">
                                    <button disabled={busy === service._id} onClick={() => setEditing(service)} type="button">Edit</button>
                                    <button disabled={busy === service._id} onClick={() => void updateService(service, { isActive: !service.isActive })} type="button">{service.isActive ? "Pause" : "Activate"}</button>
                                    <button className="danger-action" disabled={busy === service._id} onClick={() => void deleteService(service)} type="button">Remove</button>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : <p className="empty-note">Your first service is a few details away.</p>}
            </section>
        </div>
    )
}

function ServiceEditor({
    service,
    onSaved,
    onCancel,
}: {
    service?: Service
    onSaved: () => void
    onCancel: () => void
}) {
    const [name, setName] = useState(service?.serviceName || "")
    const [category, setCategory] = useState<string>(service?.category || serviceCategories[0])
    const [description, setDescription] = useState(service?.description || "")
    const [price, setPrice] = useState(service ? String(service.price) : "")
    const [location, setLocation] = useState(service?.location || "")
    const [existingImages, setExistingImages] = useState<string[]>(service?.images || [])
    const [files, setFiles] = useState<File[]>([])
    const [submitting, setSubmitting] = useState(false)

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        setSubmitting(true)
        try {
            const images = [...existingImages]
            for (const file of files) {
                const data = new FormData()
                data.append("image", file)
                const result = await apiRequest<{ url: string }>("/api/uploads/images", { method: "POST", body: data })
                images.push(result.url)
            }
            const payload = {
                serviceName: name,
                category,
                description,
                price: Number(price),
                location,
                images: images.slice(0, 8),
            }
            await apiRequest(
                service ? `/api/services/${service._id}` : "/api/services",
                { method: service ? "PATCH" : "POST", body: JSON.stringify(payload) },
            )
            toast(service ? "Service changes saved." : "Service submitted for review.")
            onSaved()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not save this service.", "error")
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <form className="stack-form service-editor" onSubmit={submit}>
            <div className="form-grid">
                <label>Service name<input maxLength={120} onChange={(event) => setName(event.target.value)} placeholder="e.g. Garden ceremony photography" required value={name} /></label>
                <label>Specialty<select onChange={(event) => setCategory(event.target.value)} value={category}>{serviceCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Price per event<input min="0" onChange={(event) => setPrice(event.target.value)} placeholder="1500" required type="number" value={price} /></label>
                <label>Location<input maxLength={120} onChange={(event) => setLocation(event.target.value)} placeholder="City, state, or destination" required value={location} /></label>
            </div>
            <label>Description<textarea maxLength={4000} onChange={(event) => setDescription(event.target.value)} placeholder="Share your approach, what's included, and what you love about your work…" required rows={4} value={description} /></label>
            <label>Service photos <span className="optional-label">Up to 8, 4 MB each</span><ServicePhotoPicker
                existingImages={service?.images || []}
                onFileChange={newFiles => setFiles(newFiles)}
                onRemove={url => setExistingImages(prev => prev.filter((u) => u !== url))}
                maxImages={8}
                maxSizeMB={4} /></label>
            {service?.images.length ? <p className="form-helper">{service.images.length} existing image{service.images.length > 1 ? "s" : ""} will be kept.</p> : null}
            <div className="form-actions">
                <button className="button button-dark" disabled={submitting} type="submit">{submitting ? "Saving…" : service ? "Save changes" : "Submit for review"} <ArrowUpRight size={16} /></button>
                {service && <button className="button button-outline" onClick={onCancel} type="button">Cancel</button>}
            </div>
        </form>
    )
}

function BookingList({ bookings, mode, onRefresh }: { bookings: Booking[]; mode: "vendor" | "customer"; onRefresh: () => void }) {
    const [busy, setBusy] = useState("")
    async function updateBooking(booking: Booking, status: string) {
        setBusy(booking._id)
        try {
            await apiRequest(`/api/bookings/${booking._id}`, { method: "PATCH", body: JSON.stringify({ status }) })
            toast(status === "cancelled" ? "Booking request cancelled." : `Request ${status}.`)
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update the booking.", "error")
        } finally {
            setBusy("")
        }
    }

    return (
        <section className="dashboard-panel">
            <div className="panel-heading"><div><span className="eyebrow">{mode === "vendor" ? "The people who found you" : "Your conversations"}</span><h2>{mode === "vendor" ? "Requests from couples" : "Your wedding requests"}</h2></div></div>
            {bookings.length ? (
                <div className="booking-list">
                    {bookings.map((booking) => (
                        <article className="booking-row" key={booking._id}>
                            <div className="booking-row-top">
                                <div><span className="eyebrow">{booking.service?.category || "Wedding service"}</span><h3>{booking.service?.serviceName || "Service listing"}</h3></div>
                                <StatusPill value={booking.status} />
                            </div>
                            <div className="booking-row-details">
                                <span><CalendarDays size={15} /> {formatDate(booking.eventDate)}</span>
                                <span><MapPin size={15} /> {booking.eventLocation}</span>
                                {mode === "vendor" && <span><Users size={15} /> {booking.customer?.name || "WedPlan customer"} · {booking.customer?.email}</span>}
                            </div>
                            {mode === "customer" && <p className="booking-requested">Requested {formatDate(booking.createdAt)}</p>}
                            {booking.message && <p className="booking-message">“{booking.message}”</p>}
                            {booking.status === "pending" && (
                                <div className="form-actions booking-actions">
                                    {mode === "vendor" ? (
                                        <>
                                            <button className="button button-dark button-small" disabled={busy === booking._id} onClick={() => void updateBooking(booking, "accepted")} type="button"><Check size={15} /> Accept</button>
                                            <button className="button button-outline button-small" disabled={busy === booking._id} onClick={() => void updateBooking(booking, "rejected")} type="button"><X size={15} /> Decline</button>
                                        </>
                                    ) : (
                                        <button className="button button-outline button-small" disabled={busy === booking._id} onClick={() => void updateBooking(booking, "cancelled")} type="button">Cancel request</button>
                                    )}
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            ) : <p className="empty-note">{mode === "vendor" ? "New booking requests will show up here." : "Your booking requests will show up here."}</p>}
        </section>
    )
}

function Subscription({ user }: { user: Pick<UserProfile, "subscriptionPlan"> }) {
    const [loading, setLoading] = useState(false)
    async function upgrade() {
        setLoading(true)
        try {
            const { url } = await apiRequest<{ url: string }>("/api/subscriptions/checkout", { method: "POST" })
            window.location.assign(url)
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not start checkout.", "error")
            setLoading(false)
        }
    }
    const premium = user.subscriptionPlan === "premium"

    return (
        <section className="subscription-layout">
            <div className="subscription-intro"><span className="eyebrow">A plan that grows with you</span><h2>More room for your good work.</h2><p>Choose the tools and visibility that feel right for your business.</p></div>
            <div className="plan-grid">
                <article className="plan-card">
                    <span className="plan-label">A lovely start</span><h3>Free</h3><div className="plan-price">$0 <small>always</small></div>
                    <ul><li><Check size={15} /> Up to 3 active services</li><li><Check size={15} /> Vendor dashboard</li><li><Check size={15} /> Booking request management</li></ul>
                    {!premium && <span className="current-plan">Your current plan</span>}
                </article>
                <article className={premium ? "plan-card plan-premium" : "plan-card plan-highlight"}>
                    <span className="plan-label"><Crown size={15} /> The extra special</span><h3>Premium</h3><div className="plan-price">Monthly plan</div>
                    <ul><li><Check size={15} /> Unlimited active services</li><li><Check size={15} /> Premium partner badge</li><li><Check size={15} /> Priority placement in search</li><li><Check size={15} /> Everything in Free</li></ul>
                    {premium ? <span className="current-plan">You&apos;re a Premium partner</span> : <button className="button button-dark button-full" disabled={loading} onClick={() => void upgrade()} type="button">{loading ? "Opening secure checkout…" : "Upgrade securely"} <ArrowUpRight size={16} /></button>}
                </article>
            </div>
            <p className="plan-footnote"><ShieldCheck size={16} /> Payments are securely handled by Stripe. Your plan activates after the payment is verified.</p>
        </section>
    )
}

function AdminUsers({
    users,
    search,
    roleFilter,
    onSearch,
    onRoleFilter,
    onRefresh,
}: {
    users: UserProfile[]
    search: string
    roleFilter: string
    onSearch: (value: string) => void
    onRoleFilter: (value: string) => void
    onRefresh: () => void
}) {
    const [pendingBlock, setPendingBlock] = useState<UserProfile | null>(null)
    const [blocking, setBlocking] = useState(false)

    async function toggleBlock(user: UserProfile) {
        setBlocking(true)
        try {
            await apiRequest(`/api/admin/users/${user._id}/block`, { method: "PATCH", body: JSON.stringify({ isBlocked: !user.isBlocked }) })
            toast(user.isBlocked ? "Account unblocked." : "Account blocked.")
            setPendingBlock(null)
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update account.", "error")
        } finally {
            setBlocking(false)
        }
    }
    return (
        <section className="dashboard-panel">
            <div className="panel-heading"><div><span className="eyebrow">People make the platform</span><h2>Manage user accounts</h2></div></div>
            <div className="admin-filters"><input onChange={(event) => onSearch(event.target.value)} placeholder="Search name or email" value={search} /><select onChange={(event) => onRoleFilter(event.target.value)} value={roleFilter}><option value="">All account types</option><option value="customer">Customers</option><option value="vendor">Vendors</option><option value="admin">Admins</option></select></div>
            <div className="admin-list">
                {users.map((user) => (
                    <article className="admin-row" key={user._id}>
                        <span className="avatar">
                            {user.image ? (
                                <img alt="" src={user.image} />
                            ) : (
                                user.name?.slice(0, 1) || "W"
                            )}
                        </span>
                        <span className="admin-user-copy"><strong>{user.name}</strong><small>{user.email}</small></span>
                        <StatusPill value={user.role} />
                        <StatusPill value={user.isBlocked ? "blocked" : "active"} />
                        <button className={user.isBlocked ? "button button-outline button-small" : "button button-dark button-small"} onClick={() => setPendingBlock(user)} type="button">{user.isBlocked ? "Unblock" : "Block"}</button>
                    </article>
                ))}
                {!users.length && <p className="empty-note">No accounts match your search.</p>}
            </div>
            <ConfirmDialog
                busy={blocking}
                confirmLabel={pendingBlock?.isBlocked ? "Unblock this account" : "Block this account"}
                description={
                    pendingBlock
                        ? pendingBlock.isBlocked
                            ? <><strong>{pendingBlock.name}</strong> ({pendingBlock.email}) will be able to sign in and use WedPlan again.</>
                            : <><strong>{pendingBlock.name}</strong> ({pendingBlock.email}) will be signed out and will no longer be able to sign in or use WedPlan until you unblock the account.</>
                        : ""
                }
                icon={pendingBlock?.isBlocked ? ShieldCheck : Ban}
                onCancel={() => setPendingBlock(null)}
                onConfirm={() => pendingBlock && void toggleBlock(pendingBlock)}
                open={Boolean(pendingBlock)}
                title={pendingBlock?.isBlocked ? "Unblock this account?" : "Block this account?"}
                tone={pendingBlock?.isBlocked ? "primary" : "danger"}
            />
        </section>
    )
}

function AdminServices({
    services,
    search,
    status,
    onSearch,
    onStatusChange,
    onRefresh,
}: {
    services: Service[]
    search: string
    status: string
    onSearch: (value: string) => void
    onStatusChange: (value: string) => void
    onRefresh: () => void
}) {
    const [busy, setBusy] = useState("")
    const [pendingDelete, setPendingDelete] = useState<Service | null>(null)
    const [deleting, setDeleting] = useState(false)

    async function updateService(service: Service, updates: Record<string, unknown>) {
        setBusy(service._id)
        try {
            await apiRequest(`/api/admin/services/${service._id}`, { method: "PATCH", body: JSON.stringify(updates) })
            toast("Service review updated.")
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update this service.", "error")
        } finally {
            setBusy("")
        }
    }
    async function deleteService(service: Service) {
        setDeleting(true)
        try {
            await apiRequest(`/api/admin/services/${service._id}`, { method: "DELETE" })
            toast("Service removed from the marketplace.")
            setPendingDelete(null)
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not remove this service.", "error")
        } finally {
            setDeleting(false)
        }
    }
    return (
        <section className="dashboard-panel">
            <div className="panel-heading"><div><span className="eyebrow">Quality first</span><h2>Review submitted services</h2><p>Open any submission to see the full listing before deciding.</p></div></div>
            <div className="admin-filters">
                <input onChange={(event) => onSearch(event.target.value)} placeholder="Search service, description, or location" value={search} />
                <select onChange={(event) => onStatusChange(event.target.value)} value={status}>
                    <option value="">All review statuses</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                </select>
            </div>
            <div className="admin-list">
                {services.map((service) => (
                    <article className="admin-service-row admin-service-row-clickable" key={service._id}>
                        <Link
                            aria-label={`Open the full review for ${service.serviceName}`}
                            className="admin-service-hit"
                            href={`/dashboard/admin/services/${service._id}`}
                        />
                        <span className="dashboard-service-image" style={service.images[0] ? { backgroundImage: `url("${service.images[0]}")` } : undefined} />
                        <div className="admin-service-copy"><strong>{service.serviceName}</strong><small>{service.category} · {service.location} · {formatPrice(service.price)}</small><p>{service.description}</p></div>
                        <StatusPill value={service.status} />
                        <div className="admin-service-actions">
                            {service.status !== "approved" && <button className="button button-dark button-small" disabled={busy === service._id} onClick={() => void updateService(service, { status: "approved" })} type="button"><Check size={14} /> Approve</button>}
                            {service.status !== "rejected" && <button className="button button-outline button-small" disabled={busy === service._id} onClick={() => void updateService(service, { status: "rejected" })} type="button">Reject</button>}
                            {service.status === "approved" && <button className="button button-outline button-small" disabled={busy === service._id} onClick={() => void updateService(service, { isActive: !service.isActive })} type="button">{service.isActive ? "Pause" : "Activate"}</button>}
                            <button className="danger-action" disabled={busy === service._id} onClick={() => setPendingDelete(service)} type="button">Delete</button>
                        </div>
                    </article>
                ))}
                {!services.length && <p className="empty-note">No services have been submitted yet.</p>}
            </div>
            <ConfirmDialog
                busy={deleting}
                confirmLabel="Delete service"
                description={pendingDelete ? <>This permanently removes <strong>{pendingDelete.serviceName}</strong> and its images from the marketplace. This action cannot be undone.</> : ""}
                icon={Trash2}
                onCancel={() => setPendingDelete(null)}
                onConfirm={() => pendingDelete && void deleteService(pendingDelete)}
                open={Boolean(pendingDelete)}
                title="Delete this service?"
                tone="danger"
            />
        </section>
    )
}

function AdminTransactions({ transactions }: { transactions: Transaction[] }) {
    return (
        <section className="dashboard-panel">
            <div className="panel-heading"><div><span className="eyebrow">Verified payment records</span><h2>Premium transactions</h2></div></div>
            <div className="transaction-list">
                {transactions.map((transaction) => (
                    <article className="transaction-row" key={transaction._id}>
                        <span className="stat-icon"><CircleDollarSign size={17} /></span>
                        <div><strong>{transaction.vendor?.businessName || transaction.vendor?.name || "Wedding professional"}</strong><small>{transaction.vendor?.email || transaction.vendorId} · {transaction.plan}</small></div>
                        <strong>{new Intl.NumberFormat("en-US", { style: "currency", currency: transaction.currency?.toUpperCase() || "USD" }).format(transaction.amount / 100)}</strong>
                        <StatusPill value={transaction.status} />
                        <small>{formatDate(transaction.createdAt)}</small>
                    </article>
                ))}
                {!transactions.length && <p className="empty-note">Verified transactions will show up here.</p>}
            </div>
            <p className="form-helper"><ShieldCheck size={15} /> Payment status comes from Stripe webhooks and cannot be changed here.</p>
        </section>
    )
}
