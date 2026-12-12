import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function NotFound() {
    return (
        <main className="error-page">
            <span className="eyebrow">A little detour</span>
            <h1>We can&apos;t find that page.</h1>
            <p>The address may have changed, or maybe it&apos;s not part of the celebration.</p>
            <Link className="button button-dark" href="/"><ArrowLeft size={16} /> Back to WedPlan</Link>
        </main>
    )
}
