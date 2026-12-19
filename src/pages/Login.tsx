import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { LoginData } from "../serives/AuthServies";

const schema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      "Use an uppercase letter, a lowercase letter, a number and a symbol",
    ),
});

type LoginForm = z.infer<typeof schema>;

export default function Login() {
  const [loginloading, setIsLoginloading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const nav = useNavigate();

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: { email: "", password: "" },
    resolver: zodResolver(schema),
    mode: "all",
  });

  function signin(data: LoginForm) {
    void LoginData(data, nav, setIsLoginloading);
  }

  return (
    <div className="w-full max-w-md animate-fade-up">
      <div className="mb-6 text-center">
        <h1 className="font-display text-[2.1rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          Sign in to pick up where you left off.
        </p>
      </div>

      <form
        className="space-y-4 rounded-3xl border border-stone-200/70 bg-white p-6 shadow-card"
        onSubmit={handleSubmit(signin)}
      >
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-600 uppercase">
            Email
          </span>

          <div className="relative">
            <Mail
              size={17}
              className="absolute top-1/2 left-3.5 -transtone-y-1/2 text-stone-400"
            />
            <input
              {...register("email")}
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-3 pr-3.5 pl-10 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
            />
          </div>

          {errors.email && (
            <span className="mt-1.5 block text-xs font-semibold text-rose-600">
              {errors.email.message}
            </span>
          )}
        </label>

        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold tracking-wide text-stone-600 uppercase">
            Password
          </span>

          <div className="relative">
            <Lock
              size={17}
              className="absolute top-1/2 left-3.5 -transtone-y-1/2 text-stone-400"
            />
            <input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="w-full rounded-xl border border-stone-200 bg-stone-50 py-3 pr-11 pl-10 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100"
            />

            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="absolute top-1/2 right-2 grid h-8 w-8 -transtone-y-1/2 place-items-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {errors.password && (
            <span className="mt-1.5 block text-xs font-semibold text-rose-600">
              {errors.password.message}
            </span>
          )}
        </label>

        <button
          type="submit"
          disabled={loginloading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ember-600 py-3 text-sm font-semibold text-white shadow-lg shadow-ember-600/20 transition hover:bg-ember-700 active:scale-[0.99] disabled:opacity-60"
        >
          {loginloading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <LogIn size={17} />
          )}
          {loginloading ? "Signing in..." : "Sign in"}
        </button>

        <p className="pt-1 text-center text-sm text-stone-500">
          New to Cove?{" "}
          <Link
            to="/register"
            className="font-semibold text-ember-700 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </div>
  );
}
