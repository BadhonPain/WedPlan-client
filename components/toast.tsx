"use client"

import { useEffect, useState } from "react"
import { CheckCircle2, CircleAlert, X } from "lucide-react"

type ToastMessage = {
    id: number
    message: string
    kind: "success" | "error"
}

export function toast(message: string, kind: ToastMessage["kind"] = "success") {
    window.dispatchEvent(new CustomEvent("wedplan:toast", { detail: { message, kind } }))
}

export function Toaster() {
    const [messages, setMessages] = useState<ToastMessage[]>([])

    useEffect(() => {
        function onToast(event: Event) {
            const detail = (event as CustomEvent<Omit<ToastMessage, "id">>).detail
            const id = Date.now() + Math.random()
            setMessages((items) => [...items, { ...detail, id }])
            window.setTimeout(
                () => setMessages((items) => items.filter((item) => item.id !== id)),
                4500,
            )
        }

        window.addEventListener("wedplan:toast", onToast)
        return () => window.removeEventListener("wedplan:toast", onToast)
    }, [])

    return (
        <div className="toast-stack" aria-live="polite" aria-atomic="false">
            {messages.map((message) => (
                <div
                    className={`toast ${message.kind === "error" ? "toast-error" : ""}`}
                    key={message.id}
                    role={message.kind === "error" ? "alert" : "status"}
                >
                    {message.kind === "error" ? (
                        <CircleAlert aria-hidden="true" size={18} />
                    ) : (
                        <CheckCircle2 aria-hidden="true" size={18} />
                    )}
                    <span>{message.message}</span>
                    <button
                        aria-label="Dismiss notification"
                        onClick={() =>
                            setMessages((items) => items.filter((item) => item.id !== message.id))
                        }
                        type="button"
                    >
                        <X aria-hidden="true" size={16} />
                    </button>
                </div>
            ))}
        </div>
    )
}
