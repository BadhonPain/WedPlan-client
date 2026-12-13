"use client"

import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"
import { motion, useReducedMotion, type Variants } from "motion/react"
import { ArrowRight, Camera, Flower2, MapPin } from "lucide-react"
import { serviceCategories } from "@/lib/wedplan"

const quickLinks = [
  { label: "Find a venue", category: serviceCategories[1], icon: MapPin },
  {
    label: "Book a photographer",
    category: serviceCategories[0],
    icon: Camera,
  },
  { label: "Choose flowers", category: serviceCategories[2], icon: Flower2 },
]

const shell: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}

const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
}

export function HomeHero() {
  const router = useRouter()
  const reduceMotion = useReducedMotion()
  const [query, setQuery] = useState("")
  const entrance = reduceMotion ? {} : { initial: "hidden", animate: "show" }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = query.trim()
    router.push(
      value ? `/services?search=${encodeURIComponent(value)}` : "/services"
    )
  }

  return (
    <section className="relative flex min-h-[100svh] w-full items-center justify-center overflow-hidden bg-night">
      <motion.div
        aria-hidden="true"
        className="absolute inset-0"
        initial={reduceMotion ? false : { scale: 1.08 }}
        animate={reduceMotion ? undefined : { scale: 1 }}
        transition={{ duration: 18, ease: "easeOut" }}
      >
        <Image
          alt=""
          className="object-cover object-center"
          fill
          priority
          sizes="100vw"
          src="/hero.webp"
        />
      </motion.div>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night/75 via-night/20 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-night via-night/70 to-transparent" />

      <motion.div
        className="relative z-10 mx-auto flex w-full max-w-[980px] flex-col items-center px-4 pt-28 pb-20 text-center sm:px-8"
        variants={shell}
        {...entrance}
      >
        <motion.h1
          className="font-display text-[clamp(2.5rem,7.2vw,5rem)] leading-none font-medium tracking-[-0.015em] text-ivory uppercase"
          variants={rise}
        >
          Where will your
          <br />
          forever begin?
        </motion.h1>

        <motion.p
          className="mt-5 max-w-md text-[13px] leading-relaxed text-ivory/85 sm:text-[15px]"
          variants={rise}
        >
          Venues, photographers, florists and caterers in one place
        </motion.p>

        <motion.form
          className="mt-9 flex h-[60px] w-full max-w-[590px] items-center gap-3 rounded-2xl border border-ivory/20 bg-ivory/10 pr-2 pl-5 shadow-[0_24px_70px_-30px_var(--night)] backdrop-blur-xl transition-colors duration-300 focus-within:border-ivory/45 focus-within:bg-ivory/15"
          onSubmit={handleSearch}
          role="search"
          variants={rise}
        >
          <label className="sr-only" htmlFor="hero-search">
            What are you looking for?
          </label>
          <input
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ivory outline-none placeholder:text-ivory/75"
            id="hero-search"
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What are you looking for?"
            type="search"
            value={query}
          />
          <button
            aria-label="Search wedding services"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ivory text-night transition duration-300 hover:bg-blush active:scale-95"
            type="submit"
          >
            <ArrowRight aria-hidden="true" size={18} />
          </button>
        </motion.form>

        <motion.div
          className="mt-6 flex flex-wrap items-center justify-center gap-2.5"
          variants={rise}
        >
          {quickLinks.map(({ label, category, icon: Icon }) => (
            <Link
              className="group inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-ivory/5 px-4 py-2.5 text-[12px] font-medium backdrop-blur-md transition duration-300 hover:border-ivory/45 hover:bg-ivory/15"
              href={`/services?category=${encodeURIComponent(category)}`}
              key={label}
            >
              <Icon
                aria-hidden="true"
                className="text-ivory/65 transition duration-300 group-hover:text-blush"
                size={15}
              />
              <span className="text-ivory/85 transition-colors duration-300 group-hover:text-ivory">
                {label}
              </span>
            </Link>
          ))}
        </motion.div>
      </motion.div>
    </section>
  )
}
