export function StatusPill({ value }: { value?: string }) {
    const status = value || "unknown"
    const label = status.charAt(0).toUpperCase() + status.slice(1)
    return <span className={`status-pill status-${status.toLowerCase()}`}>{label}</span>
}
