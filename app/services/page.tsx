import { ServiceBrowser } from "@/components/service-browser"

export default async function ServicesPage({
    searchParams,
}: {
    searchParams: Promise<{ category?: string }>
}) {
    const { category } = await searchParams
    return <ServiceBrowser initialCategory={category || ""} />
}
