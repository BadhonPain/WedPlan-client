import { Dashboard } from "@/components/dashboard"

export default async function DashboardPage({
    params,
}: {
    params: Promise<{ segments?: string[] }>
}) {
    const { segments = [] } = await params
    return <Dashboard segments={segments} />
}
