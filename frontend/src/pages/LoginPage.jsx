import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Lock, Wallet, AlertCircle, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import PasswordInput from "@/components/common/PasswordInput";
import { authService } from "@/services/api";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [demoCredentials, setDemoCredentials] = useState(null);
  const [demoCredentialsError, setDemoCredentialsError] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login, account } = useAuth();
  const { show: showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    authService.getDemoCredentials()
      .then((credentials) => {
        if (active) setDemoCredentials(credentials.enabled ? credentials : null);
      })
      .catch(() => {
        if (active) {
          setDemoCredentialsError("Demo credentials could not be loaded. Check the API connection.");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (credentials) => {
    setError("");
    setSubmitting(true);
    try {
      await login(credentials);
      showToast({ title: "Welcome back", message: "You are logged in", type: "success" });
      navigate("/");
    } catch (err) {
      const message = err.message || "Incorrect password. Please try again.";
      setError(message);
      showToast({ title: "Login failed", message, type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    return handleLogin({ email: email.trim() || undefined, password });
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
          <h1 className="text-2xl font-bold sm:text-3xl">Welcome Back</h1>
          {account.name && (
            <p className="mt-2 text-sm text-slate-300">
              <span className="font-semibold text-emerald-400">{account.name}</span>, enter your password
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {demoCredentials && (
            <section className="rounded-xl border border-emerald-400/20 bg-emerald-500/5 p-3 text-sm" aria-label="Demo credentials">
              <p className="mb-2 font-semibold text-emerald-300">Demo Login</p>
              <p className="text-slate-300">Email: <span className="font-mono text-white">{demoCredentials.email}</span></p>
              <p className="text-slate-300">Password: <span className="font-mono text-white">{demoCredentials.password}</span></p>
              <Button
                type="button"
                className="mt-3 w-full rounded-xl border border-emerald-400/30 bg-emerald-500/10 py-2 font-semibold text-emerald-200 hover:bg-emerald-500/20"
                disabled={submitting}
                onClick={() => handleLogin({
                  email: demoCredentials.email,
                  password: demoCredentials.password,
                })}
              >
                {submitting ? "Signing in..." : "Login with Demo Account"}
              </Button>
            </section>
          )}
          {demoCredentialsError && (
            <p role="alert" className="rounded-xl border border-amber-400/20 bg-amber-500/10 p-3 text-sm text-amber-200">
              {demoCredentialsError}
            </p>
          )}
          {error && (
            <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 z-10 w-4 h-4 -translate-y-1/2 text-slate-500" />
              <Input
                type="email"
                placeholder={demoCredentials ? "Enter your email" : "Email (optional for legacy accounts)"}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded-xl border-slate-700 bg-slate-950/70 pl-11 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500"
                required={Boolean(demoCredentials)}
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-slate-300">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 z-10 w-4 h-4 -translate-y-1/2 text-slate-500" />
              <PasswordInput
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="rounded-xl border-slate-700 bg-slate-950/70 pl-11 text-white placeholder:text-slate-600 focus:border-emerald-500 focus:ring-emerald-500"
                required
              />
            </div>
          </div>
          <Button
            type="submit"
            className="w-full rounded-xl bg-emerald-500 py-3 font-semibold text-slate-950 hover:bg-emerald-400"
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Login"}
          </Button>
          <p className="text-center text-sm text-slate-400">
            New user?{" "}
            <Link
              to="/register"
              className="font-semibold text-emerald-400 hover:text-emerald-300 hover:underline"
            >
              Create Account
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
};

export default LoginPage;
