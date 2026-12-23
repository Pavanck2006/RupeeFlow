import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, User, Wallet, AlertCircle, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import PasswordInput from "@/components/common/PasswordInput";

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const { show: showToast } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      const msg = "Password must be at least 6 characters";
      setError(msg);
      showToast({ title: "Validation error", message: msg, type: "error" });
      return;
    }
    if (form.password !== form.confirmPassword) {
      const msg = "Passwords do not match";
      setError(msg);
      showToast({ title: "Validation error", message: msg, type: "error" });
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      showToast({ title: "Account created", message: "You are now logged in", type: "success" });
      navigate("/");
    } catch (err) {
      const msg = err.message || "Failed to create account";
      setError(msg);
      showToast({ title: "Registration failed", message: msg, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-10 text-white">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-emerald-400/10 blur-3xl" />
      </div>
      <main className="relative w-full max-w-md rounded-3xl border border-emerald-400/10 bg-slate-900/90 p-6 shadow-2xl shadow-black/40 sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20">
            <Wallet className="h-8 w-8" />
          </div>
          <p className="mb-2 text-xs font-bold tracking-[0.35em] text-emerald-400">RUPEE FLOW</p>
          <h1 className="text-2xl font-bold sm:text-3xl">Create your account</h1>
          <p className="mt-2 text-sm text-slate-400">
            Set up your personal finance account
          </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">
              Full name
            </label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 z-10 w-4 h-4 -translate-y-1/2 text-slate-500" />
              <Input
                type="text"
                placeholder="John Doe"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="rounded-xl border-slate-700 bg-slate-950/70 pl-11 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">
              Email
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 z-10 w-4 h-4 -translate-y-1/2 text-slate-500" />
              <Input
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="rounded-xl border-slate-700 bg-slate-950/70 pl-11 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500"
                autoComplete="email"
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">
              Create password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 z-10 w-4 h-4 -translate-y-1/2 text-slate-500" />
              <PasswordInput
                placeholder="•••••••• (min 6 chars)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="rounded-xl border-slate-700 bg-slate-950/70 pl-11 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">
              Confirm password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 z-10 w-4 h-4 -translate-y-1/2 text-slate-500" />
              <PasswordInput
                placeholder="•••••••• Confirm your password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                className="rounded-xl border-slate-700 bg-slate-950/70 pl-11 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>
          </div>
          <Button type="submit" className="w-full rounded-xl bg-emerald-500 py-3 font-semibold text-slate-950 hover:bg-emerald-400" disabled={submitting}>
            {submitting ? "Creating account..." : <><User className="w-4 h-4 mr-2" /> Create account</>}
          </Button>
          <p className="text-center text-sm text-slate-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              Login
            </Link>
          </p>
          <Link
            to="/login"
            className="block text-center text-sm font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
          >
            Back to Login
          </Link>
        </form>
      </main>
    </div>
  );
};

export default RegisterPage;
