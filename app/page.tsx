import Link from "next/link"
import {
    ArrowDownRight,
    ArrowUpRight,
    BadgeCheck,
    CalendarHeart,
    Camera,
    Flower2,
    MapPin,
    Utensils,
} from "lucide-react"
import { FeaturedServices } from "@/components/featured-services"
import { Reveal } from "@/components/reveal"
import { serviceCategories } from "@/lib/wedplan"

const categoryDetails = [
    { title: serviceCategories[0], note: "Honest, artful storytelling", icon: Camera, image: "photo-1537633552985-df8429e8048b" },
    { title: serviceCategories[1], note: "A place that feels like you", icon: MapPin, image: "photo-1519167758481-83f550bb49b3" },
    { title: serviceCategories[2], note: "Flowers with a little feeling", icon: Flower2, image: "photo-1497250681960-ef046c08a56e" },
    { title: serviceCategories[3], note: "The good stuff, beautifully served", icon: Utensils, image: "photo-1511795409834-ef04bbd61622" },
]

export default function Home() {
    return (
        <main>
            <section className="hero">
                <div className="hero-image" aria-hidden="true" />
                <div className="hero-content">
                    <span className="hero-kicker"><span className="kicker-spark">✳</span> A softer way to plan your day</span>
                    <h1>Make room for<br /><em>the meaningful.</em></h1>
                    <p>Find the people who make your wedding feel unmistakably yours. Thoughtfully chosen, easy to compare, ready when you are.</p>
                    <div className="hero-actions">
                        <Link className="button button-dark" href="/services">Explore wedding services <ArrowUpRight size={17} /></Link>
                        <Link className="button button-light" href="/sign-up?role=vendor">I&apos;m a wedding pro <ArrowUpRight size={17} /></Link>
                    </div>
                    <div className="hero-proof">
                        <span className="proof-avatars"><i>A</i><i>M</i><i>J</i></span>
                        <span>Made for real people<br /><strong>and their one-of-a-kind days.</strong></span>
                    </div>
                </div>
                <div className="hero-note">
                    <span className="note-line" />
                    <span>THE DAY YOU&apos;LL<br />TELL STORIES ABOUT</span>
                    <ArrowDownRight aria-hidden="true" size={18} />
                </div>
            </section>

            <div className="trust-strip">
                <span>Good plans start with good people</span>
                <span className="trust-dot" />
                <span>Thoughtful vendors, all in one place</span>
                <span className="trust-dot" />
                <span>Your day, your way</span>
            </div>

            <Reveal>
                <FeaturedServices />
            </Reveal>

            <section className="section category-section">
                <div className="section-heading">
                    <div>
                        <span className="eyebrow">The details that make it yours</span>
                        <h2>Find your kind of wonderful.</h2>
                        <p>Start with what matters most. The rest falls into place.</p>
                    </div>
                    <Link className="text-link" href="/services">All specialties <ArrowUpRight size={17} /></Link>
                </div>
                <div className="category-grid">
                    {categoryDetails.map(({ title, note, icon: Icon, image }, index) => (
                        <Reveal delay={index * 0.06} key={title}>
                            <Link
                                className="category-card"
                                href={`/services?category=${encodeURIComponent(title)}`}
                                style={{ backgroundImage: `linear-gradient(180deg,rgba(31,35,31,.02),rgba(22,28,24,.7)),url("https://images.unsplash.com/${image}?auto=format&fit=crop&w=800&q=85")` }}
                            >
                                <span className="category-icon"><Icon size={18} /></span>
                                <span className="category-copy">
                                    <small>{note}</small>
                                    <strong>{title}</strong>
                                </span>
                                <span className="category-arrow"><ArrowUpRight size={18} /></span>
                            </Link>
                        </Reveal>
                    ))}
                </div>
                <div className="category-extra">
                    {serviceCategories.slice(4).map((category) => (
                        <Link href={`/services?category=${encodeURIComponent(category)}`} key={category}>
                            {category} <ArrowUpRight size={15} />
                        </Link>
                    ))}
                </div>
            </section>

            <section className="promise-section">
                <div className="promise-image" role="img" aria-label="A couple celebrating their wedding outdoors" />
                <div className="promise-copy">
                    <span className="eyebrow">A little less scrolling. A lot more feeling.</span>
                    <h2>Planning should feel like <em>part of the celebration.</em></h2>
                    <p>Skip the endless tabs and crossed fingers. Meet vetted wedding professionals, see what they offer, and keep every conversation moving in one thoughtful place.</p>
                    <div className="promise-points">
                        <div><BadgeCheck size={19} /><span><strong>People you can feel good about</strong><small>Every service is reviewed before it goes live.</small></span></div>
                        <div><CalendarHeart size={19} /><span><strong>Your plans, all in one place</strong><small>Send a request and follow its progress.</small></span></div>
                    </div>
                    <Link className="text-link" href="/services">Find your people <ArrowUpRight size={17} /></Link>
                </div>
            </section>

            <section className="steps-section section">
                <div className="steps-intro">
                    <span className="eyebrow">Easy does it</span>
                    <h2>A lovely day starts with a few good steps.</h2>
                    <p>Bring your ideas and a little curiosity. We&apos;ll help with the rest.</p>
                </div>
                <div className="steps-list">
                    {[
                        ["01", "Find what feels right", "Explore trusted pros by specialty, place, and the details that matter to you."],
                        ["02", "Start a conversation", "Share your date and a little about your plans. Your vendor will take it from there."],
                        ["03", "Keep the good things close", "See every request and response together as your celebration comes to life."],
                    ].map(([number, title, copy]) => (
                        <Reveal className="step-card" delay={Number(number) * 0.04} key={number}>
                            <span className="step-number">{number}</span>
                            <div><h3>{title}</h3><p>{copy}</p></div>
                            <ArrowUpRight aria-hidden="true" size={18} />
                        </Reveal>
                    ))}
                </div>
            </section>

            <section className="closing-cta">
                <span className="eyebrow">Your story is the good part</span>
                <h2>Let&apos;s make a day<br /><em>that feels like you.</em></h2>
                <Link className="button button-light" href="/services">Find your wedding team <ArrowUpRight size={17} /></Link>
                <span className="cta-flower" aria-hidden="true">✳</span>
            </section>
        </main>
    )
}
