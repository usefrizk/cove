import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Loader2, UserPlus } from "lucide-react";
import RegisterData from "../serives/AuthServies";

const schema = z
  .object({
    name: z
      .string()
      .min(3, "Name must be at least 3 characters")
      .max(30, "Name is too long"),
    username: z
      .string()
      .min(4, "Username must be at least 4 characters")
      .max(20, "Username is too long")
      .regex(/^[a-zA-Z0-9_]+$/, "Use letters, numbers and _ only"),
    email: z.string().min(1, "Email is required").email("Enter a valid email"),
    gender: z.string().min(1, "Choose a gender"),
    dateOfBirth: z.string().min(1, "Choose your date of birth"),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
        "Use an uppercase letter, a lowercase letter, a number and a symbol",
      ),
    rePassword: z.string().min(1, "Confirm your password"),
  })
  .refine((data) => data.password === data.rePassword, {
    message: "The passwords do not match",
    path: ["rePassword"],
  });

type RegisterForm = z.infer<typeof schema>;

const fieldClass =
  "w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-3 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-ember-300 focus:bg-white focus:ring-4 focus:ring-ember-100";
const labelClass =
  "mb-1.5 block text-xs font-semibold tracking-wide text-stone-600 uppercase";

export default function Register() {
  const [isloading, setIsloading] = useState(false);
  const navigate = useNavigate();

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: {
      name: "",
      username: "",
      email: "",
      dateOfBirth: "",
      gender: "",
      password: "",
      rePassword: "",
    },
    resolver: zodResolver(schema),
    mode: "all",
  });

  function signup(userdata: RegisterForm) {
    void RegisterData({ ...userdata }, setIsloading, navigate);
  }

  return (
    <div className="w-full max-w-xl animate-fade-up">
      <div className="mb-5 text-center">
        <h1 className="font-display text-[2.1rem] leading-tight font-semibold text-ink sm:text-[2.4rem]">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-stone-500">
          It takes less than a minute.
        </p>
      </div>

      <form
        className="space-y-4 rounded-3xl border border-stone-200/70 bg-white p-6 shadow-card"
        onSubmit={handleSubmit(signup)}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Full name</span>
            <input
              {...register("name")}
              type="text"
              placeholder="Yousef Rezk"
              className={fieldClass}
            />
            {errors.name && (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.name.message}
              </span>
            )}
          </label>

          <label className="block">
            <span className={labelClass}>Username</span>
            <input
              {...register("username")}
              type="text"
              placeholder="yousef_rezk"
              className={fieldClass}
            />
            {errors.username && (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.username.message}
              </span>
            )}
          </label>
        </div>

        <label className="block">
          <span className={labelClass}>Email</span>
          <input
            {...register("email")}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={fieldClass}
          />
          {errors.email && (
            <span className="mt-1.5 block text-xs font-semibold text-rose-600">
              {errors.email.message}
            </span>
          )}
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Gender</span>
            <select {...register("gender")} className={fieldClass}>
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {errors.gender && (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.gender.message}
              </span>
            )}
          </label>

          <label className="block">
            <span className={labelClass}>Date of birth</span>
            <input
              {...register("dateOfBirth")}
              type="date"
              className={fieldClass}
            />
            {errors.dateOfBirth && (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.dateOfBirth.message}
              </span>
            )}
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Password</span>
            <input
              {...register("password")}
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className={fieldClass}
            />
            {errors.password && (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.password.message}
              </span>
            )}
          </label>

          <label className="block">
            <span className={labelClass}>Confirm password</span>
            <input
              {...register("rePassword")}
              type="password"
              autoComplete="new-password"
              placeholder="••••••••"
              className={fieldClass}
            />
            {errors.rePassword && (
              <span className="mt-1.5 block text-xs font-semibold text-rose-600">
                {errors.rePassword.message}
              </span>
            )}
          </label>
        </div>

        <button
          type="submit"
          disabled={isloading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-ember-600 py-3 text-sm font-semibold text-white shadow-lg shadow-ember-600/20 transition hover:bg-ember-700 active:scale-[0.99] disabled:opacity-60"
        >
          {isloading ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <UserPlus size={17} />
          )}
          {isloading ? "Creating account..." : "Create account"}
        </button>

        <p className="pt-1 text-center text-sm text-stone-500">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-ember-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </div>
  );
}
