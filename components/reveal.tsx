"use client"

import { motion } from "motion/react"
import type { ReactNode } from "react"

export function Reveal({
    children,
    delay = 0,
    className,
}: {
    children: ReactNode
    delay?: number
    className?: string
}) {
    return (
        <motion.div
            className={className}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay, ease: [0.2, 0.75, 0.25, 1] }}
        >
            {children}
        </motion.div>
    )
}
