// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { Organization } from "@/models/Organization";
import { User } from "@/models/User"; // Your Sequelize User model

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials.password) return null;

        const user = await User.findOne({ where: { email: credentials.email } });
        if (!user) return null;

        const isValid = await compare(credentials.password, user.password);
        if (!isValid) return null;

        // Include tenant info
        const org = await Organization.findByPk(user.organizationId);

        return { id: user.id, email: user.email, orgSlug: org?.slug };
      },
    }),
  ],
  session: {
    strategy: "jwt", // Store session in JWT
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.orgSlug = user?.orgSlug; // attach tenant info to token
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session as any).orgSlug = token.orgSlug;
      }
      return session;
    },
  },
  pages: {
    // signIn: "/auth/signin",
  },
});


export { handler as GET, handler as POST };
