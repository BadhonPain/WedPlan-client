import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"

export default function PaymentCancelPage() {
    return (
        <main className="payment-page">
            <div className="payment-card">
                <span className="payment-symbol payment-symbol-muted"><ArrowLeft size={25} /></span>
                <span className="eyebrow">No worries, there&apos;s no rush</span>
                <h1>Checkout was cancelled.</h1>
                <p>Your current plan is unchanged. Whenever you&apos;re ready, you can come back and explore Premium.</p>
                <div className="payment-security"><ShieldCheck size={17} /> No payment was confirmed.</div>
                <Link className="button button-dark" href="/dashboard/vendor/subscription">Return to plans</Link>
            </div>
        </main>
    )
}
