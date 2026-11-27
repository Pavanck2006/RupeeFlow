import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Lock, Wallet, ArrowLeft, Mail, AlertCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import Button from "@/components/common/Button";
import PasswordInput from "@/components/common/PasswordInput";
import Card from "@/components/common/Card";

const ResetPasswordPage = () => {
  const { resettoken } = useParams();
  const [form, setForm] = useState({ password: "", confirmPassword: "" });
  const [submitting, setSubmitting] = useState(false);
  const [validating, setValidating] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const { validateResetToken, resetPassword } = useAuth();
  const { show: showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    const checkToken = async () => {
      try {
        await validateResetToken(resettoken);
        if (active) setTokenValid(true);
      } catch (err) {
        if (active) setTokenValid(false);
      } finally {
        if (active) setValidating(false);
      }
    };
    if (resettoken) {
      checkToken();
    } else {
      setValidating(false);
      setTokenValid(false);
    }
    return () => {
      active = false;
    };
  }, [resettoken, validateResetToken]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    // Validate passwords match
    if (form.password !== form.confirmPassword) {
      showToast({ title: "Error", message: "Passwords do not match", type: "error" });
      setSubmitting(false);
      return;
    }

    // Validate password strength
    if (form.password.length < 6) {
      showToast({ title: "Error", message: "Password must be at least 6 characters", type: "error" });
      setSubmitting(false);
      return;
    }

    try {
      await resetPassword(resettoken, { password: form.password });
      showToast({ title: "Password reset", message: "Your password has been reset successfully", type: "success" });
      setResetDone(true);
    } catch (err) {
      showToast({ title: "Reset failed", message: err.message || "Invalid or expired reset token", type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  if (validating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
        <Card className="w-full max-w-md mx-auto text-center py-10">
          <p className="text-neutral-500 dark:text-neutral-400">Validating reset link...</p>
        </Card>
      </div>
    );
  }

  if (!tokenValid && !resetDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
        <Card className="w-full max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-red-600 text-white mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Invalid or Expired Link</h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-2">
              This password reset link is invalid or has expired. Please request a new one.
            </p>
          </div>
          <div className="space-y-3">
            <Button onClick={() => navigate("/forgot-password")} className="w-full">
              Request New Reset Link
            </Button>
            <Button variant="outline" onClick={() => navigate("/login")} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (resetDone) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
        <Card className="w-full max-w-md mx-auto">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-600 text-white mb-4">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Password Reset</h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-2">
              Your password has been reset successfully.
            </p>
          </div>
          <div className="space-y-4">
            <Button onClick={() => navigate("/login")} className="w-full">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Sign In
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950 px-4">
      <Card className="w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-600 text-white mb-4">
            <Wallet className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">Reset Password</h2>
          <p className="text-neutral-500 dark:text-neutral-400 mt-2">
            Enter your new password below
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <PasswordInput
                placeholder="•••••••• (min 6 chars)"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
              <PasswordInput
                placeholder="•••••••• Confirm your password"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                required
              />
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Resetting..." : "Reset Password"}
          </Button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Remember your password?{" "}
            <Link to="/login" className="text-brand-600 dark:text-brand-400 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </Card>
    </div>
  );
};

export default ResetPasswordPage;
