import React, { useState } from "react";
import { useLocation, useSearchParams } from "wouter";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import { login } from "@/lib/auth-api";
import { setAuthenticated } from "@/lib/auth";

type FieldErrors = { email?: string; password?: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const [, navigate] = useLocation();
  const [searchParams] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!email.trim()) next.email = "Enter your email";
    else if (!EMAIL_RE.test(email.trim())) next.email = "Enter a valid email";
    if (!password) next.password = "Enter your password";
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const next = validate();
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const { accessToken } = await login(email.trim(), password);
      setAuthenticated(accessToken);
      navigate(searchParams.get("next") || "/admin/products", { replace: true });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cms-scope">
      <div className="cms-login">
        <aside className="cms-login-panel">
          <div className="cms-login-brand">
            <div className="cms-login-mark">S</div>
            <div>
              <div className="cms-login-brand-name">StoreAdmin</div>
              <div className="cms-login-brand-sub">ECOMMERCE CMS</div>
            </div>
          </div>

          <div className="cms-login-copy">
            <h2>Manage every product, order, and shelf from one place.</h2>
            <p>Sign in with your admin credentials to reach the catalogue, inventory, and storefront tools.</p>
          </div>

          <div className="cms-login-foot">&copy; {new Date().getFullYear()} StoreAdmin</div>
        </aside>

        <main className="cms-login-main">
          <form className="cms-login-form" onSubmit={handleSubmit} noValidate>
            <h1 className="cms-login-title">Sign in</h1>
            <p className="cms-login-sub">Enter your admin credentials to continue.</p>

            {formError && (
              <div className="cms-login-error" role="alert">
                <AlertCircle size={15} />
                <span>{formError}</span>
              </div>
            )}

            <div className="cms-field">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                className="cms-login-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errors.email}
                autoComplete="username"
                autoFocus
                placeholder="e.g. jacob.quaye@delzy.com"
              />
              {errors.email && <span className="cms-field-error">{errors.email}</span>}
            </div>

            <div className="cms-field">
              <label htmlFor="login-password">Password</label>
              <div className="cms-login-input-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  className="cms-login-input"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={!!errors.password}
                  autoComplete="current-password"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="icon-btn cms-login-pw-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <span className="cms-field-error">{errors.password}</span>}
            </div>

            <button type="submit" className="btn btn-primary cms-login-submit" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </main>
      </div>
    </div>
  );
}
