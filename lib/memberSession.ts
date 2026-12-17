import {cookies} from "next/headers";
import {decrypt, encrypt} from "@/lib/cryptoUtil";

const COOKIE_NAME = 'secret';
// Long enough to cover a game created in November and revealed after Three Kings' Day.
const MAX_AGE_SECONDS = 60 * 60 * 24 * 120;

/** Stores the member secret in an encrypted, http-only cookie scoped to the game path. */
export async function setMemberSecret(gameId: string, secret: string) {
    const cookieStore = await cookies();
    cookieStore.set(COOKIE_NAME, encrypt(secret), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: `/${gameId}`,
        maxAge: MAX_AGE_SECONDS,
    });
}

export async function getMemberSecret(): Promise<string | undefined> {
    const cookieStore = await cookies();
    const encryptedSecret = cookieStore.get(COOKIE_NAME)?.value;
    if (!encryptedSecret) {
        return undefined;
    }
    try {
        return decrypt(encryptedSecret);
    } catch {
        // Tampered cookie or rotated SECRET_KEY: behave as an anonymous visitor.
        return undefined;
    }
}
