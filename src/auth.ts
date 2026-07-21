import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

// Only university emails of the form ug{ACADEMIC_ID}@cse.pstu.ac.bd are
// considered. The Student whitelist is the single source of truth — no
// assumptions about the ID prefix (readmitted students have 2002xxx IDs).
const EMAIL_RE = /^ug(\d{7})@cse\.pstu\.ac\.bd$/;

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  // Required behind reverse proxies (Railway); host comes from x-forwarded-host.
  trustHost: true,
  session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
  pages: {
    signIn: "/",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ profile }) {
      const email = profile?.email?.toLowerCase();
      if (!email || profile?.email_verified === false) return false;

      const match = EMAIL_RE.exec(email);
      if (!match) return false;

      const academicId = match[1]!;
      const student = await prisma.student.findUnique({
        where: { academicId },
      });
      if (!student) return false;

      // academicId is unique on User, so one student = at most one account.
      await prisma.user.upsert({
        where: { email },
        update: {
          name: student.name,
          image: typeof profile?.picture === "string" ? profile.picture : null,
        },
        create: {
          email,
          academicId,
          name: student.name,
          image: typeof profile?.picture === "string" ? profile.picture : null,
        },
      });
      return true;
    },
    async jwt({ token, profile, trigger }) {
      if (trigger === "signIn" && profile?.email) {
        const match = EMAIL_RE.exec(profile.email.toLowerCase());
        if (match) token.academicId = match[1];
      }
      return token;
    },
    async session({ session, token }) {
      if (typeof token.academicId === "string") {
        session.user.academicId = token.academicId;
      }
      return session;
    },
  },
});
