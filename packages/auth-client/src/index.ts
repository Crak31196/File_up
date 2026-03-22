import { auth } from "@clerk/nextjs/server";

export async function getAuth() {
  return await auth();
}

export async function requireAuth() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("UNAUTHORIZED");
  }
  return userId;
}
