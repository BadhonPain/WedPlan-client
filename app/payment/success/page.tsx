import Link from "next/link"
import { ArrowUpRight, CheckCircle2, ShieldCheck } from "lucide-react"

export default function PaymentSuccessPage() {
    return (
        <main className="payment-page">
            <div className="payment-card">
                <span className="payment-symbol"><CheckCircle2 size={26} /></span>
                <span className="eyebrow">Thank you for supporting WedPlan</span>
                <h1>Your payment is on its way.</h1>
                <p>Stripe is securely confirming your subscription. Premium access appears in your vendor dashboard after the verified payment event arrives.</p>
                <div className="payment-security"><ShieldCheck size={17} /> This page alone does not activate your plan.</div>
                <Link className="button button-dark" href="/dashboard/vendor/subscription">Back to your plan <ArrowUpRight size={16} /></Link>
            </div>
        </main>
    )
}
