"use client";

import { createAuthClient } from "better-auth/react";

/** Klien autentikasi. Origin sama dengan web, jadi baseURL tidak perlu diisi. */
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
