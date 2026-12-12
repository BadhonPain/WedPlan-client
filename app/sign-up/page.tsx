import { AuthForm } from "@/components/auth-form"

export default async function SignUpPage({
    searchParams,
}: {
    searchParams: Promise<{ role?: string; next?: string }>
}) {
    const { role, next } = await searchParams
    return <AuthForm defaultRole={role === "vendor" ? "vendor" : "customer"} mode="sign-up" returnTo={next} />
}
