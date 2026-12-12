export const serviceCategories = [
    "Photography & Videography",
    "Wedding Venues",
    "Decoration & Florist",
    "Catering Services",
    "Makeup & Styling",
    "Wedding Fashion",
] as const

export type ServiceCategory = (typeof serviceCategories)[number]

export type VendorSummary = {
    id: string
    name: string
    image: string | null
    isPremium: boolean
}

export type Service = {
    _id: string
    serviceName: string
    category: ServiceCategory
    description: string
    price: number
    location: string
    images: string[]
    status: "pending" | "approved" | "rejected"
    isActive: boolean
    createdAt: string
    vendor?: VendorSummary | null
}

export type Booking = {
    _id: string
    serviceId: string
    customerId: string
    vendorId: string
    eventDate: string
    eventLocation: string
    message: string
    status: "pending" | "accepted" | "rejected" | "cancelled"
    createdAt: string
    service: Service | null
    customer?: { _id: string; name: string; email: string; image?: string }
}

export type UserProfile = {
    _id: string
    name: string
    email: string
    image?: string
    role: "customer" | "vendor" | "admin"
    isBlocked?: boolean
    businessName?: string
    subscriptionPlan?: "free" | "premium"
}

export const apiUrl =
    process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5000"

export async function getAuthToken() {
    const response = await fetch("/api/auth/token", {
        credentials: "include",
        cache: "no-store",
    })
    if (!response.ok) {
        throw new Error("Please sign in to continue.")
    }

    const result = (await response.json()) as { token?: string }
    if (!result.token) {
        throw new Error("Your session could not be verified. Please sign in again.")
    }
    return result.token
}

export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    authenticated = true,
): Promise<T> {
    const headers = new Headers(options.headers)
    if (authenticated) {
        headers.set("Authorization", `Bearer ${await getAuthToken()}`)
    }
    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json")
    }

    let response: Response
    try {
        response = await fetch(`${apiUrl}${path}`, {
            ...options,
            headers,
            cache: "no-store",
        })
    } catch {
        throw new Error("WedPlan could not reach the server. Check that the API is running.")
    }

    if (response.status === 204) return undefined as T
    const result = (await response.json().catch(() => ({}))) as { error?: string } & T
    if (!response.ok) {
        throw new Error(result.error || `The request failed (${response.status}).`)
    }
    return result
}

export function formatPrice(price: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    }).format(price)
}

export function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(new Date(date))
}

export function imageUrl(images?: string[]) {
    return images?.[0] || ""
}

export function roleDashboard(role?: string | null) {
    if (role === "admin") return "/dashboard/admin"
    if (role === "vendor") return "/dashboard/vendor"
    return "/dashboard/customer"
}
