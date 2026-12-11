import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/auth/server";

export const dynamic = "force-dynamic";

export const { GET, POST } = toNextJsHandler(auth);
