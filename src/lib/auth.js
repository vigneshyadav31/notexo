import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { connectDB } from "./mongodb";
import User from "@/models/User";

// Fail fast in production if the JWT signing secret is missing/weak — without a
// strong secret, session tokens become forgeable.
if (
  process.env.NODE_ENV === "production" &&
  (!process.env.NEXTAUTH_SECRET || process.env.NEXTAUTH_SECRET.length < 32)
) {
  throw new Error(
    "NEXTAUTH_SECRET must be set to a strong value (>= 32 characters) in production."
  );
}

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "Email & Password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Email and password are required");
        }

        await connectDB();

        const user = await User.findOne({
          email: credentials.email.toLowerCase(),
        });

        if (!user) {
          throw new Error("No account found with this email");
        }

        if (!user.emailVerified) {
          throw new Error("Please verify your email first");
        }

        if (!user.passwordHash) {
          throw new Error(
            "This account uses Google sign-in. Please use Google to log in."
          );
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );
        if (!isValid) {
          throw new Error("Invalid password");
        }

        return {
          id: user._id.toString(),
          email: user.email,
          name: user.username,
          username: user.username,
        };
      },
    }),
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [
          GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          }),
        ]
      : []),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();

        let existingUser = await User.findOne({
          email: user.email.toLowerCase(),
        });

        if (!existingUser) {
          // Auto-create user from Google — generate username from email
          const baseUsername = user.email
            .split("@")[0]
            .replace(/[^a-zA-Z0-9_]/g, "_")
            .slice(0, 25);
          let username = baseUsername;
          let counter = 1;

          while (await User.findOne({ username })) {
            username = `${baseUsername}_${counter}`;
            counter++;
          }

          existingUser = await User.create({
            username,
            email: user.email.toLowerCase(),
            provider: "google",
            emailVerified: true,
          });
        }

        user.id = existingUser._id.toString();
        user.username = existingUser.username;
      }

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.userId = user.id;
        token.username = user.username || user.name;
        token.sub = user.id;
        token.email = user.email;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        const userId = token.userId || token.sub;
        session.user.id = userId;
        session.user.username = token.username;
        session.user.email = token.email;
        session.user.isAdmin = token.email === process.env.ADMIN_EMAIL;

        if (userId) {
          await connectDB();
          const user = await User.findById(userId)
            .select("plan planType planExpiresAt username email")
            .lean();

          if (user) {
            session.user.plan = user.plan || "free";
            session.user.planType = user.planType || null;
            session.user.planExpiresAt = user.planExpiresAt || null;
            session.user.username = user.username;
            session.user.email = user.email;
            session.user.isAdmin = user.email === process.env.ADMIN_EMAIL;
          } else {
            session.user.plan = "free";
            session.user.planType = null;
            session.user.planExpiresAt = null;
          }
        }
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  secret: process.env.NEXTAUTH_SECRET,
};
