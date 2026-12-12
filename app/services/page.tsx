import { ServiceBrowser } from "@/components/service-browser"

export default async function ServicesPage({
    searchParams,
}: {
    searchParams: Promise<{ category?: string; search?: string }>
}) {
    const { category, search } = await searchParams
    return <ServiceBrowser initialCategory={category || ""} initialSearch={search || ""} />
}
