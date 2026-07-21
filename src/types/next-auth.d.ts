import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      academicId: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    academicId?: string;
  }
}
