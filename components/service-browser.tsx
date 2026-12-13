"use client"

import Link from "next/link"
import { useCallback, useEffect, useState } from "react"
import { ArrowUpRight, Search, SlidersHorizontal, Sparkles } from "lucide-react"
import { ServiceCard } from "@/components/service-card"
import { serviceCategories, type Service } from "@/lib/wedplan"
import { apiRequest } from "@/lib/wedplan"

export function ServiceBrowser({ initialCategory, initialSearch = "" }: { initialCategory: string; initialSearch?: string }) {
    const [services, setServices] = useState<Service[]>([])
    const [search, setSearch] = useState(initialSearch)
    const [category, setCategory] = useState(initialCategory)
    const [location, setLocation] = useState("")
    const [minPrice, setMinPrice] = useState("")
    const [maxPrice, setMaxPrice] = useState("")
    const [sort, setSort] = useState("featured")
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    const loadServices = useCallback(async () => {
        setLoading(true)
        setError("")
        const params = new URLSearchParams()
        if (search.trim()) params.set("search", search.trim())
        if (category) params.set("category", category)
        if (location.trim()) params.set("location", location.trim())
        if (minPrice) params.set("minPrice", minPrice)
        if (maxPrice) params.set("maxPrice", maxPrice)
        params.set("sort", sort)

        try {
            const result = await apiRequest<{ services: Service[] }>(
                `/api/services?${params.toString()}`,
                {},
                false,
            )
            setServices(result.services)
        } catch (cause) {
            setError(cause instanceof Error ? cause.message : "Could not load wedding services.")
        } finally {
            setLoading(false)
        }
    }, [category, location, maxPrice, minPrice, search, sort])

    useEffect(() => {
        let active = true
        const params = new URLSearchParams({ sort: "featured" })
        if (initialCategory) params.set("category", initialCategory)
        if (initialSearch.trim()) params.set("search", initialSearch.trim())
        apiRequest<{ services: Service[] }>(`/api/services?${params}`, {}, false)
            .then(({ services: items }) => {
                if (active) setServices(items)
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
    }, [initialCategory, initialSearch])

    return (
        <main className="listing-page">
            <section className="listing-intro">
                <span className="eyebrow"><Sparkles size={14} /> A marketplace with a little more heart</span>
                <h1>Find the people who<br /><em>make it yours.</em></h1>
                <p>Wedding professionals worth knowing, all in one place. Search by specialty, find your corner of the world, and let the good plans begin.</p>
            </section>
            <section aria-label="Filter wedding services" className="filter-panel">
                <label className="filter-search">
                    <span><Search size={17} /> Service</span>
                    <input onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void loadServices()} placeholder="Try “garden venue”" value={search} />
                </label>
                <label>
                    <span>Specialty</span>
                    <select onChange={(event) => setCategory(event.target.value)} value={category}>
                        <option value="">All specialties</option>
                        {serviceCategories.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                </label>
                <label>
                    <span><SlidersHorizontal size={15} /> Location</span>
                    <input onChange={(event) => setLocation(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void loadServices()} placeholder="City or destination" value={location} />
                </label>
                <label>
                    <span>Min. budget</span>
                    <input min="0" onChange={(event) => setMinPrice(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void loadServices()} placeholder="$0" type="number" value={minPrice} />
                </label>
                <label>
                    <span>Max. budget</span>
                    <input min="0" onChange={(event) => setMaxPrice(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void loadServices()} placeholder="Any" type="number" value={maxPrice} />
                </label>
                <label className="filter-sort">
                    <span>Sort by</span>
                    <select onChange={(event) => setSort(event.target.value)} value={sort}>
                        <option value="featured">Featured &amp; newest</option>
                        <option value="newest">Newest first</option>
                        <option value="price-asc">Price: low to high</option>
                        <option value="price-desc">Price: high to low</option>
                    </select>
                </label>
                <button className="button button-dark filter-submit" onClick={() => void loadServices()} type="button">
                    Search <ArrowUpRight size={16} />
                </button>
            </section>

            <div className="results-bar">
                <div>
                    <span className="eyebrow">A good place to start</span>
                    <h2>{category || "Thoughtful wedding services"}</h2>
                </div>
                <span>{loading ? "Finding your people…" : `${services.length} ${services.length === 1 ? "service" : "services"}`}</span>
            </div>

            {error ? (
                <div className="empty-note" role="alert">
                    <strong>We couldn&apos;t load the services.</strong>
                    <span>{error}</span>
                    <button className="text-link" onClick={() => void loadServices()} type="button">Try again <ArrowUpRight size={16} /></button>
                </div>
            ) : loading ? (
                <div className="service-grid">
                    {Array.from({ length: 6 }, (_, index) => <div className="service-skeleton" key={index} />)}
                </div>
            ) : services.length ? (
                <div className="service-grid">
                    {services.map((service) => <ServiceCard key={service._id} service={service} />)}
                </div>
            ) : (
                <div className="empty-note">
                    <strong>No services found just yet.</strong>
                    <span>Try a different search or take a look at all specialties.</span>
                    <Link className="text-link" href="/services">Clear filters <ArrowUpRight size={16} /></Link>
                </div>
            )}
        </main>
    )
}
