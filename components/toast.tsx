"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { CheckCircle2, CircleAlert, Info, X, type LucideIcon } from "lucide-react"

type ToastKind = "success" | "error" | "info"

type ToastMessage = {
    id: number
    message: string
    kind: ToastKind
}

const MAX_VISIBLE = 3
const DURATION: Record<ToastKind, number> = { success: 4000, info: 4500, error: 7000 }
const STYLES: Record<ToastKind, { icon: LucideIcon; color: string }> = {
    success: { icon: CheckCircle2, color: "text-[#7FD6C2]" },
    error: { icon: CircleAlert, color: "text-[#FF9AA8]" },
    info: { icon: Info, color: "text-[#A99BF5]" },
}
const EMPTY: ToastMessage[] = []

let messages = EMPTY
let nextId = 0
const listeners = new Set<() => void>()

function publish(next: ToastMessage[]) {
    messages = next
    listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
        listeners.delete(listener)
    }
}

function dismiss(id: number) {
    publish(messages.filter((item) => item.id !== id))
}

export function toast(message: string, kind: ToastKind = "success") {
    const others = messages.filter((item) => item.message !== message || item.kind !== kind)
    publish([...others, { id: ++nextId, message, kind }].slice(-MAX_VISIBLE))
}

function ToastItem({ id, message, kind, paused }: ToastMessage & { paused: boolean }) {
    const remaining = useRef(DURATION[kind])
    const reduceMotion = useReducedMotion()
    const { icon: Icon, color } = STYLES[kind]

    useEffect(() => {
        if (paused) return
        const startedAt = Date.now()
        const timer = window.setTimeout(() => dismiss(id), remaining.current)
        return () => {
            window.clearTimeout(timer)
            remaining.current -= Date.now() - startedAt
        }
    }, [id, paused])

    return (
        <motion.li
            layout={!reduceMotion}
            initial={{ opacity: 0, y: reduceMotion ? 0 : 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: reduceMotion ? 0 : 40 }}
            transition={{ duration: 0.2 }}
            role={kind === "error" ? "alert" : undefined}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-[#2E3260] bg-[#171A38]/95 p-4 text-sm text-[#F7F3EE] shadow-xl shadow-black/30 backdrop-blur"
        >
            <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${color}`} />
            <p className="min-w-0 flex-1 break-words leading-6">{message}</p>
            <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(id)}
                className="-m-1 rounded-full p-1.5 text-[#B9B6D3] transition-colors hover:bg-white/10 hover:text-[#F7F3EE] focus-visible:outline-2 focus-visible:outline-[#A99BF5]"
            >
                <X aria-hidden="true" className="size-4" />
            </button>
        </motion.li>
    )
}

export function Toaster() {
    const items = useSyncExternalStore(subscribe, () => messages, () => EMPTY)
    const [hovered, setHovered] = useState(false)
    const [focused, setFocused] = useState(false)

    if (!items.length && (hovered || focused)) {
        setHovered(false)
        setFocused(false)
    }

    return (
        <ol
            aria-live="polite"
            aria-label="Notifications"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onFocus={() => setFocused(true)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
            }}
            className="pointer-events-none fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-60 flex flex-col gap-2 sm:left-auto sm:w-96"
        >
            <AnimatePresence initial={false}>
                {items.map((item) => (
                    <ToastItem key={item.id} {...item} paused={hovered || focused} />
                ))}
            </AnimatePresence>
        </ol>
    )
}