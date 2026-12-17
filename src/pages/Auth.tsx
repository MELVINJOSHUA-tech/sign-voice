import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, AudioLines, Check, Eye, EyeOff, KeyRound, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../lib/auth";
import { supabase } from "../lib/supabase";

type AuthMode = "login" | "register" | "forgot" | "reset";

export function AuthPage({ mode }: { mode: AuthMode }) {
  const { configured } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [showResendConfirmation, setShowResendConfirmation] = useState(false);
  const navigate = useNavigate();
  const isLogin = mode === "login";
  const isRegister = mode === "register";
  const isReset = mode === "reset";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(""); setSuccess("");
    setShowResendConfirmation(false);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");
    if (isReset) {
      if (password.length < 8) return setError("Use a password with at least 8 characters.");
      if (password !== String(form.get("confirm") ?? "")) return setError("Your passwords do not match.");
      if (!supabase) return setError("Authentication is not configured. Add your Supabase URL and anon key to .env.local.");
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !sessionData.session) return setError("This reset link has expired. Request a new one and try again.");
      setLoading(true);
      const { error: updateError } = await supabase.auth.updateUser({ password });
      setLoading(false);
      if (updateError) setError(updateError.message);
      else setSuccess("Your password has been updated. You can now sign in with your new password.");
      return;
    }
    if (mode === "forgot") {
      if (!email) return setError("Enter your email address to receive a reset link.");
      if (!supabase) return setError("Authentication is not configured. " + "Add your Supabase URL and anon key to .env.local.");
      setLoading(true);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}reset-password` });
      setLoading(false);
      if (resetError) setError(resetError.message); else setSuccess("If an account exists for this address, a password reset link is on its way.");
      return;
    }
    if (!email || !password) return setError("Please complete all required fields.");
    if (isRegister) {
      const name = String(form.get("name") ?? "").trim();
      const confirm = String(form.get("confirm") ?? "");
      if (!name) return setError("Please enter your full name.");
      if (password.length < 8) return setError("Use a password with at least 8 characters.");
      if (password !== confirm) return setError("Your passwords do not match.");
      if (!form.get("terms")) return setError("Please accept the terms to create an account.");
      if (!supabase) return setError("Authentication is not configured. Add your Supabase URL and anon key to .env.local.");
      localStorage.setItem("signvoice-remember", form.get("remember") ? "true" : "false");
      setLoading(true);
      const { data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: name },
          emailRedirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
        },
      });
      setLoading(false);
      if (authError) setError(authError.message);
      else if (data.session) navigate("/app/onboarding");
      else {
        setConfirmationEmail(email);
        setShowResendConfirmation(true);
        setSuccess("Check your email to confirm your address. Use the newest confirmation email.");
      }
      return;
    }
    if (!supabase) return setError("Authentication is not configured. Add your Supabase URL and anon key to .env.local.");
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (authError) {
      setError(authError.message);
      if (authError.code === "email_not_confirmed") {
        setConfirmationEmail(email);
        setShowResendConfirmation(true);
      }
    }
    else navigate("/app/dashboard");
  }

  async function resendConfirmation() {
    if (!supabase || !confirmationEmail) return;
    setError(""); setSuccess(""); setLoading(true);
    const { error: resendError } = await supabase.auth.resend({
      type: "signup",
      email: confirmationEmail,
      options: { emailRedirectTo: new URL(import.meta.env.BASE_URL, window.location.origin).toString() },
    });
    setLoading(false);
    if (resendError) setError(resendError.message);
    else setSuccess("A fresh confirmation email is on its way. Use the newest link.");
  }

  return <main className="auth-page">
    <div className="auth-visual">
      <Link to="/" className="brand"><span className="brand-mark"><AudioLines size={19} /></span><span>SIGN<span className="brand-light">VOICE</span></span></Link>
      <div className="auth-art">
        <div className="auth-orbit orbit-one" /><div className="auth-orbit orbit-two" />
        <div className="auth-art-card"><span className="sound-wave">〰</span><span className="art-hand">✋</span><span className="art-spark">✦</span></div>
        <div className="auth-art-caption"><span className="pulse-dot" />Every gesture, understood</div>
      </div>
      <div className="auth-visual-copy"><p className="eyebrow">COMMUNICATION FOR EVERYONE</p><h2>A little more understanding changes everything.</h2><p>Technology should bring us closer. Let's make every conversation count.</p></div>
      <div className="auth-visual-foot"><span>Made for connection</span><span>© 2025 Sign Voice</span></div>
    </div>
    <div className="auth-panel">
      <Link to="/" className="back-home"><ArrowLeft size={16} /> Back to home</Link>
      <div className="auth-form-wrap">
        <div className="auth-icon"><KeyRound size={20} /></div>
        <p className="eyebrow">{isLogin ? "YOUR SPACE IS WAITING" : isRegister ? "START SOMETHING GOOD" : "ACCOUNT RECOVERY"}</p>
        <h1>{isLogin ? "Welcome back" : isRegister ? "Create your account" : isReset ? "Choose a new password" : "Reset your password"}</h1>
        <p className="auth-subtitle">{isLogin ? "Sign in to pick up right where you left off." : isRegister ? "A more connected conversation starts here." : isReset ? "Choose a new password for your Sign Voice account." : "We'll send you a link to create a new password."}</p>
        {!configured && <div className="notice-box"><ShieldCheck size={17} /><span>Supabase is not configured yet. Add your project credentials to enable account access.</span></div>}
        <form className="auth-form" onSubmit={submit} noValidate>
          {isRegister && <label>Full name<div className="input-wrap"><UserRound size={17} /><input name="name" autoComplete="name" placeholder="How should we call you?" required /></div></label>}
          {mode !== "reset" && <label>Email address<div className="input-wrap"><Mail size={17} /><input name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></div></label>}
          {mode !== "forgot" && <>
            <label>Password<div className="input-wrap"><KeyRound size={17} /><input name="password" type={showPassword ? "text" : "password"} autoComplete={isLogin ? "current-password" : "new-password"} placeholder={isRegister || isReset ? "At least 8 characters" : "Enter your password"} required /><button className="input-action" type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
            {isLogin && <div className="form-meta"><label className="checkbox-label"><input type="checkbox" name="remember" defaultChecked /> Remember me</label><Link to="/forgot-password">Forgot password?</Link></div>}
            {isRegister && <><label>Confirm password<div className="input-wrap"><KeyRound size={17} /><input name="confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Enter your password again" required /></div></label><label className="checkbox-label terms-check"><input type="checkbox" name="terms" /> I agree to the <Link to="/terms" target="_blank">terms of service</Link> and <Link to="/privacy" target="_blank">privacy policy</Link>.</label></>}
            {isReset && <label>Confirm new password<div className="input-wrap"><KeyRound size={17} /><input name="confirm" type={showPassword ? "text" : "password"} autoComplete="new-password" placeholder="Enter your new password again" required /></div></label>}
          </>}
          {error && <div className="form-error" role="alert">{error}</div>}
          {success && <div className="form-success" role="status"><Check size={17} />{success}</div>}
          {success && isReset ? <Link className="button button-primary auth-submit" to="/login">Back to sign in <span>→</span></Link> : <button className="button button-primary auth-submit" disabled={loading}>{loading ? <><span className="spinner spinner-white" /> Please wait…</> : isLogin ? "Sign in" : isRegister ? "Create account" : isReset ? "Update password" : "Send reset link"}<span>→</span></button>}
          {showResendConfirmation && <button className="text-button" type="button" disabled={loading} onClick={resendConfirmation}>Resend confirmation email</button>}
        </form>
        <p className="auth-switch">{isLogin ? <>New to Sign Voice? <Link to="/register">Create an account</Link></> : isRegister ? <>Already have an account? <Link to="/login">Sign in</Link></> : isReset ? <>Reset link expired? <Link to="/forgot-password">Request another</Link></> : <>Remembered it? <Link to="/login">Back to sign in</Link></>}</p>
      </div>
    </div>
  </main>;
}

export function OnboardingPage() {
  const { user } = useAuth();
  const [step, setStep] = useState(0);
  const [voice, setVoice] = useState(localStorage.getItem("signvoice-voice") ?? "default");
  const navigate = useNavigate();
  const steps = [
    { title: "Welcome to Sign Voice", body: "A thoughtful space to turn signs into speech, one conversation at a time.", icon: "✦" },
    { title: "A quick note about your camera", body: "Your camera is only used while the translator is open. Video stays on your device; only hand landmark coordinates are sent to the recognition service.", icon: "◎" },
    { title: "Make it sound like you", body: "Choose your preferred speech voice. You can change this anytime in Settings.", icon: "◖" },
  ];
  function finish() {
    if (!user) return navigate("/login");
    localStorage.setItem(`signvoice-onboarded-${user.id}`, "true");
    localStorage.setItem("signvoice-voice", voice);
    navigate("/app/dashboard");
  }
  return <main className="onboarding-screen">
    <div className="onboarding-card">
      <Link to="/" className="brand"><span className="brand-mark"><AudioLines size={18} /></span><span>SIGN<span className="brand-light">VOICE</span></span></Link>
      <div className="onboarding-progress">{steps.map((_, i) => <span className={i <= step ? "current" : ""} key={i} />)}</div>
      <div className="onboarding-illustration">{steps[step].icon}</div>
      <p className="eyebrow">A QUICK INTRO · {step + 1} OF {steps.length}</p>
      <h1>{steps[step].title}</h1><p className="onboarding-copy">{steps[step].body}</p>
      {step === 2 && <div className="voice-select"><label htmlFor="voice">Speech preference</label><select id="voice" value={voice} onChange={(e) => setVoice(e.target.value)}><option value="default">System default</option><option value="slow">Slower pace</option><option value="off">Text only — no speech</option></select></div>}
      <div className="onboarding-actions"><button className="button button-primary" onClick={() => step === steps.length - 1 ? finish() : setStep(step + 1)}>{step === steps.length - 1 ? "Finish setup" : "Continue"} <span>→</span></button><button className="text-button" onClick={finish}>Skip for now</button></div>
      <p className="onboarding-privacy">Your privacy comes first. <ShieldCheck size={14} /></p>
    </div>
  </main>;
}
