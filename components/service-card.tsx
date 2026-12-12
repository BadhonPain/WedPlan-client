import Link from "next/link"
import { ArrowUpRight, BadgeCheck, MapPin } from "lucide-react"
import type { Service } from "@/lib/wedplan"
import { formatPrice, imageUrl } from "@/lib/wedplan"

export function ServiceCard({ service }: { service: Service }) {
    const cover = imageUrl(service.images)

    return (
        <article className="service-card">
            <Link
                aria-label={`View ${service.serviceName}`}
                className="service-image"
                href={`/services/${service._id}`}
                style={cover ? { backgroundImage: `url("${cover}")` } : undefined}
            >
                {!cover && <span className="image-placeholder">A little more lovely</span>}
                {service.vendor?.isPremium && <span className="premium-label"><BadgeCheck size={14} /> WedPlan partner</span>}
                <span className="image-open"><ArrowUpRight size={17} /></span>
            </Link>
            <div className="service-card-content">
                <span className="eyebrow">{service.category}</span>
                <Link className="service-card-title" href={`/services/${service._id}`}>{service.serviceName}</Link>
                <div className="service-vendor">
                    {service.vendor?.image ? (
                        <img alt="" className="avatar avatar-small" src={service.vendor.image} />
                    ) : (
                        <span className="avatar avatar-small avatar-initial">
                            {service.vendor?.name?.slice(0, 1) || "W"}
                        </span>
                    )}
                    <span>{service.vendor?.name || "Wedding professional"}</span>
                </div>
                <div className="service-card-meta">
                    <span><MapPin size={14} /> {service.location}</span>
                    <strong>{formatPrice(service.price)}<small> / event</small></strong>
                </div>
            </div>
        </article>
    )
}
