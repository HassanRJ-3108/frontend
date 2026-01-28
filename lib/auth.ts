import { betterAuth } from "better-auth";
import { Pool } from "pg";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL!,
});

export const auth = betterAuth({
    database: pool,
    emailAndPassword: {
        enabled: true,
        minPasswordLength: 8,
        requireEmailVerification: false, // DISABLED - no email verification needed
    },
    secret: process.env.BETTER_AUTH_SECRET!,
    trustedOrigins: ["http://localhost:3000", "http://localhost:3001"],
});

export type Session = typeof auth.$Infer.Session;
