"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react"
import {
    ArrowUpRight,
    BadgeCheck,
    Ban,
    CalendarDays,
    Check,
    CircleAlert,
    CircleDollarSign,
    ClipboardList,
    Crown,
    Eye,
    ImageUp,
    LayoutDashboard,
    LogOut,
    MapPin,
    Pause,
    Pencil,
    Play,
    Plus,
    Settings2,
    ShieldCheck,
    Store,
    Trash2,
    Undo2,
    Users,
    X,
} from "lucide-react"
import { AdminServiceReview } from "@/components/admin-service-review"
import { ConfirmDialog } from "@/components/confirm-dialog"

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
    const [serviceStatus, setServiceStatus] = useState("pending")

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
    }, [detailId, role, roleFilter, search, section, serviceSearch])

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
    const [pendingDelete, setPendingDelete] = useState<Service | null>(null)
    const [deleting, setDeleting] = useState(false)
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
        setDeleting(true)
        try {
            await apiRequest(`/api/services/${service._id}`, { method: "DELETE" })
            toast("Service removed.")
            setPendingDelete(null)
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not remove this service.", "error")
        } finally {
            setDeleting(false)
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
                                <div className="dashboard-service-main">
                                    <div className="dashboard-service-thumb">
                                        {service.images[0] ? (
                                            <img alt={service.serviceName} src={service.images[0]} />
                                        ) : (
                                            <span className="dashboard-service-thumb-empty">No photo</span>
                                        )}
                                    </div>
                                    <div className="dashboard-service-info">
                                        <strong>{service.serviceName}</strong>
                                        <small>{service.category} · {formatPrice(service.price)}</small>
                                    </div>
                                </div>
                                <div className="dashboard-service-controls">
                                    <StatusPill value={service.status} />
                                    <button className="service-action-button service-action-edit" disabled={busy === service._id} onClick={() => setEditing(service)} type="button">
                                        <Pencil size={15} /> Edit
                                    </button>
                                    <button className="service-action-button service-action-pause" disabled={busy === service._id} onClick={() => void updateService(service, { isActive: !service.isActive })} type="button">
                                        {service.isActive ? <Pause size={15} /> : <Play size={15} />}
                                        {service.isActive ? "Pause" : "Resume"}
                                    </button>
                                    <button className="service-action-button service-action-remove" disabled={busy === service._id} onClick={() => setPendingDelete(service)} type="button">
                                        <Trash2 size={15} /> Remove
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : <p className="empty-note">Your first service is a few details away.</p>}
            </section>
            <ConfirmDialog
                busy={deleting}
                confirmLabel="Delete"
                description={pendingDelete ? <>Delete <strong>{pendingDelete.serviceName}</strong>? This cannot be undone.</> : ""}
                icon={Trash2}
                onCancel={() => setPendingDelete(null)}
                onConfirm={() => pendingDelete && void deleteService(pendingDelete)}
                open={Boolean(pendingDelete)}
                title="Delete this service?"
                tone="danger"
            />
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
    const [primaryUrl, setPrimaryUrl] = useState(service?.images?.[0] || "")
    const [primaryFile, setPrimaryFile] = useState<File | null>(null)
    const [primaryPreview, setPrimaryPreview] = useState("")
    const [optionalUrls, setOptionalUrls] = useState<string[]>(service?.images?.slice(1) || [])
    const [optionalFiles, setOptionalFiles] = useState<File[]>([])
    const [optionalPreviews, setOptionalPreviews] = useState<string[]>([])
    const [photoError, setPhotoError] = useState("")
    const [submitting, setSubmitting] = useState(false)
    const primaryInputRef = useRef<HTMLInputElement>(null)
    const optionalInputRef = useRef<HTMLInputElement>(null)
    const primaryPreviewRef = useRef("")
    const optionalPreviewsRef = useRef<string[]>([])

    useEffect(() => {
        primaryPreviewRef.current = primaryPreview
    }, [primaryPreview])

    useEffect(() => {
        optionalPreviewsRef.current = optionalPreviews
    }, [optionalPreviews])

    useEffect(() => {
        return () => {
            if (primaryPreviewRef.current) URL.revokeObjectURL(primaryPreviewRef.current)
            optionalPreviewsRef.current.forEach((url) => URL.revokeObjectURL(url))
        }
    }, [])

    function setPrimary(file: File | null) {
        if (primaryPreview) URL.revokeObjectURL(primaryPreview)
        if (!file) {
            setPrimaryFile(null)
            setPrimaryPreview("")
            return
        }
        if (file.size > 4 * 1024 * 1024) {
            setPhotoError("Primary photo must be 4 MB or smaller.")
            return
        }
        setPhotoError("")
        setPrimaryFile(file)
        setPrimaryPreview(URL.createObjectURL(file))
    }

    function addOptional(files: File[]) {
        const remaining = 7 - optionalUrls.length - optionalFiles.length
        const accepted: File[] = []
        for (const file of files.slice(0, Math.max(0, remaining))) {
            if (file.size > 4 * 1024 * 1024) {
                setPhotoError("Each photo must be 4 MB or smaller.")
                continue
            }
            accepted.push(file)
        }
        if (!accepted.length) return
        setPhotoError("")
        setOptionalFiles((current) => [...current, ...accepted])
        setOptionalPreviews((current) => [...current, ...accepted.map((file) => URL.createObjectURL(file))])
    }

    function removeOptionalUrl(index: number) {
        setOptionalUrls((current) => current.filter((_, i) => i !== index))
    }

    function removeOptionalFile(index: number) {
        setOptionalPreviews((current) => {
            const url = current[index]
            if (url) URL.revokeObjectURL(url)
            return current.filter((_, i) => i !== index)
        })
        setOptionalFiles((current) => current.filter((_, i) => i !== index))
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        const hasPrimary = Boolean(primaryFile || primaryUrl)
        if (!hasPrimary) {
            setPhotoError("Add a primary photo before submitting.")
            return
        }
        setPhotoError("")
        setSubmitting(true)
        try {
            let primary = primaryUrl
            if (primaryFile) {
                const data = new FormData()
                data.append("image", primaryFile)
                const result = await apiRequest<{ url: string }>("/api/uploads/images", { method: "POST", body: data })
                primary = result.url
            }
            const uploadedOptional: string[] = []
            for (const file of optionalFiles) {
                const data = new FormData()
                data.append("image", file)
                const result = await apiRequest<{ url: string }>("/api/uploads/images", { method: "POST", body: data })
                uploadedOptional.push(result.url)
            }
            const images = [primary, ...optionalUrls, ...uploadedOptional].filter(Boolean).slice(0, 8)
            const payload = {
                serviceName: name,
                category,
                description,
                price: Number(price),
                location,
                images,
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

    const primaryDisplay = primaryPreview || primaryUrl
    const optionalCount = optionalUrls.length + optionalFiles.length

    return (
        <form className="stack-form service-editor" onSubmit={submit}>
            <div className="form-grid">
                <label>Service name<input maxLength={120} onChange={(event) => setName(event.target.value)} placeholder="e.g. Garden ceremony photography" required value={name} /></label>
                <label>Specialty<select onChange={(event) => setCategory(event.target.value)} value={category}>{serviceCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
                <label>Price per event<input min="0" onChange={(event) => setPrice(event.target.value)} placeholder="1500" required type="number" value={price} /></label>
                <label>Location<input maxLength={120} onChange={(event) => setLocation(event.target.value)} placeholder="City, state, or destination" required value={location} /></label>
            </div>
            <label>Description<textarea maxLength={4000} onChange={(event) => setDescription(event.target.value)} placeholder="Share your approach, what's included, and what you love about your work…" required rows={4} value={description} /></label>

            <div className="service-photo-fields">
                <div className="service-photo-field">
                    <div className="service-photo-field-heading">
                        <span>Primary photo <span className="service-photo-required">(required)</span></span>
                        <small>1 image · 4 MB max</small>
                    </div>
                    {primaryDisplay ? (
                        <div className="service-photo-preview-card service-photo-preview-card-primary">
                            <img alt="Primary service photo" src={primaryDisplay} />
                            <button
                                aria-label="Remove primary photo"
                                className="service-photo-remove"
                                onClick={() => {
                                    setPrimary(null)
                                    setPrimaryUrl("")
                                    if (primaryInputRef.current) primaryInputRef.current.value = ""
                                }}
                                type="button"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ) : (
                        <div
                            className={photoError && !primaryDisplay ? "service-drop-zone service-drop-zone-error" : "service-drop-zone"}
                            onClick={() => primaryInputRef.current?.click()}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => {
                                event.preventDefault()
                                const file = event.dataTransfer.files?.[0] || null
                                setPrimary(file)
                            }}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault()
                                    primaryInputRef.current?.click()
                                }
                            }}
                            role="button"
                            tabIndex={0}
                        >
                            <ImageUp size={22} />
                            <strong>Add primary photo</strong>
                            <span>Click or drag and drop</span>
                        </div>
                    )}
                    <input
                        accept="image/*"
                        className="service-photo-input"
                        onChange={(event) => {
                            setPrimary(event.target.files?.[0] || null)
                            event.target.value = ""
                        }}
                        ref={primaryInputRef}
                        type="file"
                    />
                </div>

                <div className="service-photo-field">
                    <div className="service-photo-field-heading">
                        <span>More photos <span className="service-photo-optional">(optional)</span></span>
                        <small>{optionalCount}/7 images · 4 MB each</small>
                    </div>
                    {(optionalUrls.length > 0 || optionalFiles.length > 0) && (
                        <div className="service-photo-grid">
                            {optionalUrls.map((url, index) => (
                                <div className="service-photo-preview-card" key={`url-${url}-${index}`}>
                                    <img alt={`Service photo ${index + 2}`} src={url} />
                                    <button aria-label="Remove photo" className="service-photo-remove" onClick={() => removeOptionalUrl(index)} type="button">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                            {optionalPreviews.map((url, index) => (
                                <div className="service-photo-preview-card" key={`file-${url}`}>
                                    <img alt={`New service photo ${index + 1}`} src={url} />
                                    <button aria-label="Remove photo" className="service-photo-remove" onClick={() => removeOptionalFile(index)} type="button">
                                        <X size={14} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                    {optionalCount < 7 && (
                        <div
                            className="service-drop-zone"
                            onClick={() => optionalInputRef.current?.click()}
                            onDragOver={(event) => event.preventDefault()}
                            onDrop={(event) => {
                                event.preventDefault()
                                addOptional(Array.from(event.dataTransfer.files || []))
                            }}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" || event.key === " ") {
                                    event.preventDefault()
                                    optionalInputRef.current?.click()
                                }
                            }}
                            role="button"
                            tabIndex={0}
                        >
                            <ImageUp size={22} />
                            <strong>Add more photos</strong>
                            <span>Click or drag and drop</span>
                        </div>
                    )}
                    <input
                        accept="image/*"
                        className="service-photo-input"
                        multiple
                        onChange={(event) => {
                            addOptional(Array.from(event.target.files || []))
                            event.target.value = ""
                        }}
                        ref={optionalInputRef}
                        type="file"
                    />
                </div>
            </div>

            {photoError && <p className="form-error service-photo-error" role="alert"><CircleAlert size={15} /> {photoError}</p>}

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
    const [pendingReject, setPendingReject] = useState<Service | null>(null)
    const [rejecting, setRejecting] = useState(false)

    const counts = {
        pending: services.filter((service) => service.status === "pending").length,
        approved: services.filter((service) => service.status === "approved").length,
        rejected: services.filter((service) => service.status === "rejected").length,
        all: services.length,
    }
    const activeTab = status || "all"
    const visibleServices = activeTab === "all" ? services : services.filter((service) => service.status === activeTab)
    const tabs = [
        { value: "pending", label: "Pending", count: counts.pending },
        { value: "approved", label: "Approved", count: counts.approved },
        { value: "rejected", label: "Rejected", count: counts.rejected },
        { value: "all", label: "All", count: counts.all },
    ]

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

    async function rejectService(service: Service) {
        setRejecting(true)
        try {
            await apiRequest(`/api/admin/services/${service._id}`, { method: "PATCH", body: JSON.stringify({ status: "rejected" }) })
            toast("Service review updated.")
            setPendingReject(null)
            onRefresh()
        } catch (cause) {
            toast(cause instanceof Error ? cause.message : "Could not update this service.", "error")
        } finally {
            setRejecting(false)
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
            <div className="admin-services-toolbar">
                <div className="admin-review-tabs" role="tablist" aria-label="Service review status">
                    {tabs.map((tab) => (
                        <button
                            aria-selected={activeTab === tab.value}
                            className={activeTab === tab.value ? "admin-review-tab admin-review-tab-active" : "admin-review-tab"}
                            key={tab.value}
                            onClick={() => onStatusChange(tab.value === "all" ? "" : tab.value)}
                            role="tab"
                            type="button"
                        >
                            {tab.label}
                            <span className="admin-review-tab-count">{tab.count}</span>
                        </button>
                    ))}
                </div>
                <div className="admin-filters admin-filters-compact">
                    <input onChange={(event) => onSearch(event.target.value)} placeholder="Search service, description, or location" value={search} />
                </div>
            </div>
            <div className="admin-list">
                {visibleServices.map((service) => (
                    <article className="admin-service-row" key={service._id}>
                        <div className="admin-service-main">
                            <div className="dashboard-service-thumb admin-service-thumb">
                                {service.images[0] ? (
                                    <img alt={service.serviceName} src={service.images[0]} />
                                ) : (
                                    <span className="dashboard-service-thumb-empty">No photo</span>
                                )}
                            </div>
                            <div className="admin-service-copy">
                                <div className="admin-service-title-row">
                                    <strong>{service.serviceName}</strong>
                                    <StatusPill value={service.status} />
                                </div>
                                <small>{service.category} · {service.location} · {formatPrice(service.price)}</small>
                                <p>{service.description}</p>
                            </div>
                        </div>
                        <div className="admin-service-actions">
                            <Link className="service-action-button service-action-neutral" href={`/dashboard/admin/services/${service._id}`}>
                                <Eye size={15} /> View
                            </Link>
                            {service.status === "pending" && (
                                <button className="service-action-button service-action-approve" disabled={busy === service._id} onClick={() => void updateService(service, { status: "approved" })} type="button">
                                    <Check size={15} /> Approve
                                </button>
                            )}
                            {service.status === "pending" && (
                                <button className="service-action-button service-action-reject" disabled={busy === service._id} onClick={() => setPendingReject(service)} type="button">
                                    <X size={15} /> Reject
                                </button>
                            )}
                            {service.status === "approved" && (
                                <button className="service-action-button service-action-neutral" disabled={busy === service._id} onClick={() => void updateService(service, { isActive: !service.isActive })} type="button">
                                    {service.isActive ? <Pause size={15} /> : <Play size={15} />}
                                    {service.isActive ? "Pause" : "Resume"}
                                </button>
                            )}
                            {service.status === "approved" && (
                                <button className="service-action-button service-action-reject" disabled={busy === service._id} onClick={() => setPendingReject(service)} type="button">
                                    <Undo2 size={15} /> Revoke approval
                                </button>
                            )}
                            <button className="service-action-button service-action-remove" disabled={busy === service._id} onClick={() => setPendingDelete(service)} type="button">
                                <Trash2 size={15} /> Delete
                            </button>
                        </div>
                    </article>
                ))}
                {!visibleServices.length && (
                    <p className="empty-note">
                        {search.trim()
                            ? "No services match your search."
                            : activeTab === "pending"
                              ? "No services are waiting for review."
                              : activeTab === "approved"
                                ? "No approved services yet."
                                : activeTab === "rejected"
                                  ? "No rejected services."
                                  : "No services have been submitted yet."}
                    </p>
                )}
            </div>
            <ConfirmDialog
                busy={rejecting}
                confirmLabel={pendingReject?.status === "approved" ? "Revoke approval" : "Reject service"}
                description={pendingReject ? <> {pendingReject.status === "approved" ? "Revoke approval for" : "Reject"} <strong>{pendingReject.serviceName}</strong>? It will be hidden from customers.</> : ""}
                icon={pendingReject?.status === "approved" ? Undo2 : X}
                onCancel={() => setPendingReject(null)}
                onConfirm={() => pendingReject && void rejectService(pendingReject)}
                open={Boolean(pendingReject)}
                title={pendingReject?.status === "approved" ? "Revoke approval?" : "Reject this service?"}
                tone="danger"
            />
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
