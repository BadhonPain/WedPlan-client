"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { ArrowUpRight } from "lucide-react"
import { ServiceCard } from "@/components/service-card"
import type { Service } from "@/lib/wedplan"
import { apiRequest } from "@/lib/wedplan"

export function FeaturedServices() {
    const [services, setServices] = useState<Service[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        let active = true
        apiRequest<{ services: Service[] }>("/api/services?sort=featured", {}, false)
            .then(({ services: items }) => {
                if (active) setServices(items.slice(0, 6))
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
    }, [])

    return (
        <section className="section featured-section">
            <div className="section-heading">
                <div>
                    <span className="eyebrow">Good people, great work</span>
                    <h2>Meet your wedding dream team.</h2>
                    <p>Real services from thoughtful professionals, ready to make your day yours.</p>
                </div>
                <Link className="text-link" href="/services">Browse every service <ArrowUpRight size={17} /></Link>
            </div>
            {loading ? (
                <div aria-label="Loading featured services" className="service-grid">
                    {Array.from({ length: 3 }, (_, index) => <div className="service-skeleton" key={index} />)}
                </div>
            ) : error ? (
                <p className="empty-note" role="status">{error}</p>
            ) : services.length ? (
                <div className="service-grid">
                    {services.map((service) => <ServiceCard key={service._id} service={service} />)}
                </div>
            ) : (
                <div className="empty-note">
                    <strong>Something lovely is taking shape.</strong>
                    <span>New services will appear here as vendors join WedPlan.</span>
                </div>
            )}
        </section>
    )
}
