"use client";

import { FormEvent, useCallback, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthProvider";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_ERROR = "Provide a valid email address.";
const PASSWORD_ERROR = "Password must be at least 6 characters.";

const isEmailValid = (value: string) => EMAIL_REGEX.test(value.trim());
const isPasswordValid = (value: string) => value.length >= 6;
const getFieldError = (field: "email" | "password", value: string) =>
  field === "email"
    ? isEmailValid(value)
      ? undefined
      : EMAIL_ERROR
    : isPasswordValid(value)
      ? undefined
      : PASSWORD_ERROR;

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ email: false, password: false });
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const router = useRouter();
  const { loginWithCredentials, isLoggingIn, errorMessage } = useAuth();

  const handleBlur = useCallback(
    (field: "email" | "password") => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      const value = field === "email" ? email : password;
      setFieldErrors((prev) => ({
        ...prev,
        [field]: getFieldError(field, value),
      }));
    },
    [email, password],
  );

  const isFormValid = useMemo(
    () => isEmailValid(email) && isPasswordValid(password),
    [email, password],
  );

  const handleLogin = useCallback(
    async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setTouched({ email: true, password: true });
      const emailError = getFieldError("email", email);
      const passwordError = getFieldError("password", password);
      setFieldErrors({
        email: emailError,
        password: passwordError,
      });

      if (emailError || passwordError) {
        return;
      }

      const success = await loginWithCredentials({
        username: email.trim(),
        password,
      });
      if (success) {
        router.replace("/call-list");
      }
    },
    [email, password, router, loginWithCredentials],
  );

  return (
    <div className="flex items-center justify-center w-600 px-4 py-12">
      <form
        className="w-full max-w-[420px] space-y-5 border border-slate-200 bg-white/90 px-6 py-10 shadow-[0_8px_30px_rgba(15,23,42,0.08)]"
        onSubmit={handleLogin}
      >
        <div>
          <label
            htmlFor="email"
            className="flex items-center text-sm font-medium text-slate-600"
          >
            <span className="text-red-500 mr-1 text-base">*</span>
            Email
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 8.25c0-1.24.93-2.25 2.08-2.25h13.84C20.07 6 21 7.01 21 8.25v7.5c0 1.24-.93 2.25-2.08 2.25H5.08C3.93 18 3 16.99 3 15.75v-7.5Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m4.5 7.5 7.5 5.25 7.5-5.25"
                />
              </svg>
            </span>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              onBlur={() => handleBlur("email")}
              required
              className="w-full border border-slate-300 bg-white px-12 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-300"
              placeholder="Email"
            />
          </div>
          {touched.email && fieldErrors.email && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="password"
            className="flex items-center text-sm font-medium text-slate-600"
          >
            <span className="text-red-500 mr-1 text-base">*</span>
            Password
          </label>
          <div className="relative mt-2">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
              <svg
                aria-hidden="true"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5.25 10.5v4.5a2.25 2.25 0 0 0 2.25 2.25h9a2.25 2.25 0 0 0 2.25-2.25v-4.5a2.25 2.25 0 0 0-2.25-2.25H7.5A2.25 2.25 0 0 0 5.25 10.5Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.25 10.5V7.5a3.75 3.75 0 0 1 7.5 0v3"
                />
              </svg>
            </span>
            <input
              id="password"
              name="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onBlur={() => handleBlur("password")}
              required
              className="w-full border border-slate-300 bg-white px-12 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-300"
              placeholder="Password"
            />
          </div>
          {touched.password && fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoggingIn || !isFormValid}
          className="bg-[#1977ff] px-6 py-3 my-2 text-sm text-white transition hover:bg-[#1667d6] focus:outline-none focus:ring-2 focus:ring-blue-300 disabled:opacity-60 cursor-pointer"
        >
          {isLoggingIn ? "Logging in…" : "Log in"}
        </button>

        {errorMessage && (
          <p className="text-center text-xs text-red-600">{errorMessage}</p>
        )}
      </form>
    </div>
  );
}
