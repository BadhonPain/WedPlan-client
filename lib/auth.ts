import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import {
    addOAuthServerContext,
    APIError,
    createAuthMiddleware,
    getOAuthState,
} from "better-auth/api";
import { jwt } from "better-auth/plugins";

const mongoUri = process.env.MONGODB_URI;
const authIssuer = process.env.BETTER_AUTH_URL
    ? new URL(process.env.BETTER_AUTH_URL).origin
    : undefined;

if (!mongoUri) {
    throw new Error("MONGODB_URI must be configured before starting Better Auth.");
}

const client = new MongoClient(mongoUri);
const db = client.db(process.env.MONGODB_DATABASE || "wedplan-db");

export const auth = betterAuth({
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 6,
    },
    baseURL: process.env.BETTER_AUTH_URL,
    hooks: {
        before: createAuthMiddleware(async (ctx) => {
            if (ctx.path === "/sign-in/social") {
                const role = ctx.body.additionalData?.role
                await addOAuthServerContext({
                    role: role === "vendor" ? "vendor" : "customer",
                })
                return
            }
            if (ctx.path !== "/sign-up/email") return

            const password = ctx.body.password
            if (
                typeof password !== "string" ||
                password.length < 6 ||
                !/[a-z]/.test(password) ||
                !/[A-Z]/.test(password)
            ) {
                throw new APIError("BAD_REQUEST", {
                    message: "Password must be at least 6 characters and include an uppercase and lowercase letter.",
                })
            }
        }),
    },
    databaseHooks: {
        user: {
            create: {
                before: async (user) => {
                    const oauthState = await getOAuthState()
                    const requestedRole =
                        oauthState?.serverContext?.role === "vendor"
                            ? "vendor"
                            : "customer"

                    return {
                        data: {
                            ...user,
                            role: user.role === "vendor" || requestedRole === "vendor"
                                ? "vendor"
                                : "customer",
                            isBlocked: false,
                            subscriptionPlan: "free",
                        },
                    }
                },
            },
        },
    },
    user: {
        additionalFields: {
            role: {
                type: "string",
                required: false,
                defaultValue: "customer",
                input: true,
            },
            isBlocked: {
                type: "boolean",
                required: false,
                defaultValue: false,
                input: false,
            },
            businessName: {
                type: "string",
                required: false,
                input: false,
            },
            subscriptionPlan: {
                type: "string",
                required: false,
                defaultValue: "free",
                input: false,
            },
            subscriptionExpiresAt: {
                type: "date",
                required: false,
                input: false,
            },
            stripeSubscriptionId: {
                type: "string",
                required: false,
                input: false,
            },
        },
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        },
    },
    database: mongodbAdapter(db, {
        client,
    }),
    plugins: [
        jwt({
            jwt: {
                audience: process.env.BETTER_AUTH_JWT_AUDIENCE || "wedplan-api",
                issuer: authIssuer,
            },
        }),
    ],
});