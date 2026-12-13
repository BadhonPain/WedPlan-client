"use client"

import { ReactNode, useEffect, useId, useRef } from "react"
import { CircleAlert, type LucideIcon } from "lucide-react"

export function ConfirmDialog({
    open,
    title,
    description,
    confirmLabel,
    cancelLabel = "Keep it as it is",
    busy = false,
    tone = "primary",
    icon: Icon = CircleAlert,
    onCancel,
    onConfirm,
}: {
    open: boolean
    title: string
    description: ReactNode
    confirmLabel: string
    cancelLabel?: string
    busy?: boolean
    tone?: "primary" | "danger"
    icon?: LucideIcon
    onCancel: () => void
    onConfirm: () => void
}) {
    const titleId = useId()
    const cardRef = useRef<HTMLDivElement>(null)
    const cancelRef = useRef<HTMLButtonElement>(null)

    useEffect(() => {
        if (!open) return
        const previousOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
        cancelRef.current?.focus()
        return () => {
            document.body.style.overflow = previousOverflow
        }
    }, [open])

    useEffect(() => {
        if (!open) return
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                if (!busy) onCancel()
                return
            }
            if (event.key !== "Tab" || !cardRef.current) return
            const focusable = cardRef.current.querySelectorAll<HTMLElement>("button:not(:disabled)")
            if (!focusable.length) return
            const first = focusable[0]
            const last = focusable[focusable.length - 1]
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault()
                last.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [busy, onCancel, open])

    if (!open) return null

    return (
        <div
            className="confirm-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget && !busy) onCancel()
            }}
        >
            <div
                aria-labelledby={titleId}
                aria-modal="true"
                className="confirm-card"
                ref={cardRef}
                role="alertdialog"
            >
                <span className={tone === "danger" ? "confirm-symbol confirm-symbol-danger" : "confirm-symbol"}>
                    <Icon aria-hidden="true" size={21} />
                </span>
                <h2 id={titleId}>{title}</h2>
                <p>{description}</p>
                <div className="confirm-actions">
                    <button className="button button-outline" disabled={busy} onClick={onCancel} ref={cancelRef} type="button">
                        {cancelLabel}
                    </button>
                    <button
                        className={tone === "danger" ? "button button-danger" : "button button-dark"}
                        disabled={busy}
                        onClick={onConfirm}
                        type="button"
                    >
                        {busy ? "Working…" : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}
