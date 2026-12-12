import { ServiceDetails } from "@/components/service-details"

export default async function ServiceDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    return <ServiceDetails id={id} />
}
