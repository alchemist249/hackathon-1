import React, { useState } from 'react';
import useAuth from '@/utils/useAuth';

export default function SignUpPage() {
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");

  const { signUpWithCredentials } = useAuth();

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!email || !password || !name) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    try {
      await signUpWithCredentials({
        email,
        password,
        name,
        callbackUrl: "/",
        redirect: true,
      });
    } catch (err) {
      const errorMessages = {
        OAuthSignin: "Couldn't start sign-up. Please try again or use a different method.",
        OAuthCallback: "Sign-up failed after redirecting. Please try again.",
        OAuthCreateAccount: "Couldn't create an account with this sign-up option. Try another one.",
        EmailCreateAccount: "This email can't be used. It may already be registered.",
        Callback: "Something went wrong during sign-up. Please try again.",
        OAuthAccountNotLinked: "This account is linked to a different sign-in method. Try using that instead.",
        CredentialsSignin: "Invalid email or password. If you already have an account, try signing in instead.",
        AccessDenied: "You don't have permission to sign up.",
        Configuration: "Sign-up isn't working right now. Please try again later.",
        Verification: "Your sign-up link has expired. Request a new one.",
      };

      setError(errorMessages[err.message] || "Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#F7F9FC] dark:bg-[#121212] p-4 transition-colors duration-200">
      <form
        noValidate
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-2xl bg-white dark:bg-[#1E1E1E] p-8 shadow-xl border border-[#E7ECF3] dark:border-[#2A2A2A] transition-colors duration-200"
      >
        <div className="text-center mb-8">
          <h1 className="font-montserrat font-bold text-2xl text-[#001D2E] dark:text-white mb-2">
            StudySync
          </h1>
          <p className="font-inter text-sm text-[#6B7280] dark:text-[#9CA3AF]">
            Join your study community
          </p>
        </div>

        <div className="space-y-6">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] font-inter">
              Full Name
            </label>
            <div className="overflow-hidden rounded-lg border border-[#D1D5DB] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 focus-within:border-[#30C4B5] focus-within:ring-1 focus-within:ring-[#30C4B5] transition-colors duration-200">
              <input
                required
                name="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full bg-transparent text-base outline-none text-[#111827] dark:text-[#E5E7EB] placeholder-[#6B7280] dark:placeholder-[#9CA3AF] font-inter"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] font-inter">
              Email
            </label>
            <div className="overflow-hidden rounded-lg border border-[#D1D5DB] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 focus-within:border-[#30C4B5] focus-within:ring-1 focus-within:ring-[#30C4B5] transition-colors duration-200">
              <input
                required
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full bg-transparent text-base outline-none text-[#111827] dark:text-[#E5E7EB] placeholder-[#6B7280] dark:placeholder-[#9CA3AF] font-inter"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="block text-sm font-medium text-[#374151] dark:text-[#E5E7EB] font-inter">
              Password
            </label>
            <div className="overflow-hidden rounded-lg border border-[#D1D5DB] dark:border-[#374151] bg-white dark:bg-[#262626] px-4 py-3 focus-within:border-[#30C4B5] focus-within:ring-1 focus-within:ring-[#30C4B5] transition-colors duration-200">
              <input
                required
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg bg-transparent text-base outline-none text-[#111827] dark:text-[#E5E7EB] placeholder-[#6B7280] dark:placeholder-[#9CA3AF] font-inter"
                placeholder="Create a password"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#30C4B5] hover:bg-[#29AF9F] active:bg-[#239E8F] px-4 py-3 text-base font-medium text-white transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#30C4B5] focus:ring-opacity-50 disabled:opacity-50 font-inter"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
          
          <p className="text-center text-sm text-[#6B7280] dark:text-[#9CA3AF] font-inter">
            Already have an account?{" "}
            <a
              href={`/account/signin${typeof window !== "undefined" ? window.location.search : ""}`}
              className="text-[#30C4B5] hover:text-[#29AF9F] font-medium transition-colors duration-200"
            >
              Sign in
            </a>
          </p>
        </div>
      </form>
    </div>
  );
}