import Link from "next/link"
import Image from "next/image"
import { AtSign, Mail, MapPin, Phone } from "lucide-react"
import { serviceCategories } from "@/lib/wedplan"

export function SiteFooter() {
    return (
        <footer className="site-footer">
            <div className="footer-main">
                <div className="footer-about">
                    <Link className="brand footer-brand" href="/">
                        <Image alt="" className="brand-mark object-cover" height={35} src="/icon.png" unoptimized width={35} />
                        <strong>WedPlan</strong>
                    </Link>
                    <p>Find the people who make your day feel like yours. Thoughtfully chosen wedding professionals, all in one place.</p>
                    <a className="footer-social" aria-label="Social media" href="https://www.instagram.com/mr_pain_102" rel="noreferrer" target="_blank">
                        <AtSign size={17} />
                    </a>
                </div>
                <div>
                    <h2>Explore</h2>
                    <Link href="/">Home</Link>
                    <Link href="/services">Browse services</Link>
                    <Link href="/sign-up">Join as a vendor</Link>
                    <Link href="/sign-in">Sign in</Link>
                </div>
                <div>
                    <h2>Specialties</h2>
                    {serviceCategories.slice(0, 5).map((category) => (
                        <Link href={`/services?category=${encodeURIComponent(category)}`} key={category}>{category}</Link>
                    ))}
                </div>
                <div>
                    <h2>Get in touch</h2>
                    <a href="mailto:badhonpain48@gmail.com"><Mail size={15} /> team@wedplan.com</a>
                    <a href="tel:+14158904321"><Phone size={15} /> +1 (415) 890-4321</a>
                    <span><MapPin size={15} /> San Francisco, CA</span>
                </div>
            </div>
            <div className="footer-bottom">
                <span>© {new Date().getFullYear()} WedPlan. Made for your forever.</span>
                <span>Thoughtful planning starts here.</span>
            </div>
        </footer>
    )
}
