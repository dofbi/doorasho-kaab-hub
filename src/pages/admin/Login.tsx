import { useState, useEffect } from "react";
import { Navigate, useNavigate, Link } from "react-router-dom";
import { Mail, Lock, Loader2, Shield, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Checkbox } from "@/components/ui/checkbox";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useHeaderSettings } from "@/hooks/useSiteSettings";
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod";

const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginStep = "credentials" | "verification";

const DEVICE_TOKEN_KEY = "dk_trusted_device";

// Get browser/device name for identification
function getDeviceName(): string {
  const ua = navigator.userAgent;
  let browser = "Unknown Browser";
  let os = "Unknown OS";

  // Detect browser
  if (ua.includes("Firefox")) browser = "Firefox";
  else if (ua.includes("Edg")) browser = "Edge";
  else if (ua.includes("Chrome")) browser = "Chrome";
  else if (ua.includes("Safari")) browser = "Safari";

  // Detect OS
  if (ua.includes("Windows")) os = "Windows";
  else if (ua.includes("Mac")) os = "macOS";
  else if (ua.includes("Linux")) os = "Linux";
  else if (ua.includes("Android")) os = "Android";
  else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS";

  return `${browser} on ${os}`;
}

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [step, setStep] = useState<LoginStep>("credentials");
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [expiresAt, setExpiresAt] = useState<Date | null>(null);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [resendDisabled, setResendDisabled] = useState(true);
  const [resendCountdown, setResendCountdown] = useState(60);
  const [trustDevice, setTrustDevice] = useState(false);
  
  const { user, isLoading: authLoading, userRole } = useAuth();
  const { data: headerSettings } = useHeaderSettings();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Countdown timer for code expiration
  useEffect(() => {
    if (!expiresAt || step !== "verification") return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
      setTimeRemaining(remaining);
      
      if (remaining === 0) {
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [expiresAt, step]);

  // Resend button countdown
  useEffect(() => {
    if (step !== "verification") return;

    const interval = setInterval(() => {
      setResendCountdown(prev => {
        if (prev <= 1) {
          setResendDisabled(false);
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [step]);

  // Redirect if already logged in with admin role
  if (!authLoading && user && userRole) {
    const redirectPath = userRole === "admin" ? "/admin" : "/admin/incidents";
    return <Navigate to={redirectPath} replace />;
  }

  const handleTrustedDeviceLogin = async (sessionData: any) => {
    const { error: sessionError } = await supabase.auth.setSession({
      access_token: sessionData.session.access_token,
      refresh_token: sessionData.session.refresh_token,
    });

    if (sessionError) {
      throw sessionError;
    }

    toast({
      title: "Welcome back!",
      description: "You have been logged in successfully.",
    });
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const newErrors: Record<string, string> = {};
      result.error.errors.forEach((err) => {
        if (err.path[0]) newErrors[err.path[0] as string] = err.message;
      });
      setErrors(newErrors);
      return;
    }
    
    setErrors({});
    setIsLoading(true);

    try {
      // Check for existing trusted device token
      const deviceToken = localStorage.getItem(DEVICE_TOKEN_KEY);

      const { data, error } = await supabase.functions.invoke("send-login-verification", {
        body: { email, password, deviceToken },
      });

      if (error) {
        throw new Error(error.message || "Failed to send verification code");
      }

      if (data?.error) {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      // Check if trusted device login was successful
      if (data?.trustedDevice && data?.session) {
        await handleTrustedDeviceLogin(data);
        return;
      }

      // Move to verification step
      setStep("verification");
      setExpiresAt(new Date(data.expiresAt));
      setTimeRemaining(300); // 5 minutes
      setResendDisabled(true);
      setResendCountdown(60);
      
      toast({
        title: "Verification Code Sent",
        description: "Check your email for the 6-digit verification code.",
      });
    } catch (err: any) {
      console.error("Send verification error:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to send verification code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerificationSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (verificationCode.length !== 6) {
      toast({
        title: "Invalid Code",
        description: "Please enter the complete 6-digit verification code.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("verify-login-code", {
        body: { 
          email, 
          password, 
          code: verificationCode,
          trustDevice,
          deviceName: trustDevice ? getDeviceName() : undefined,
        },
      });

      if (error) {
        throw new Error(error.message || "Failed to verify code");
      }

      if (data?.error) {
        toast({
          title: "Verification Failed",
          description: data.error,
          variant: "destructive",
        });
        setVerificationCode("");
        return;
      }

      if (data?.session) {
        // Store device token if provided
        if (data.deviceToken) {
          localStorage.setItem(DEVICE_TOKEN_KEY, data.deviceToken);
        }

        // Set the session in Supabase client
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });

        if (sessionError) {
          throw sessionError;
        }

        toast({
          title: "Welcome back!",
          description: trustDevice 
            ? "You have been logged in. This device is now trusted for 30 days."
            : "You have been logged in successfully.",
        });

        // Navigate will happen automatically through auth state change
      }
    } catch (err: any) {
      console.error("Verification error:", err);
      toast({
        title: "Verification Error",
        description: err.message || "Failed to verify code. Please try again.",
        variant: "destructive",
      });
      setVerificationCode("");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResendDisabled(true);
    setResendCountdown(60);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke("send-login-verification", {
        body: { email, password },
      });

      if (error) {
        throw new Error(error.message || "Failed to resend verification code");
      }

      if (data?.error) {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      setExpiresAt(new Date(data.expiresAt));
      setTimeRemaining(300);
      setVerificationCode("");
      
      toast({
        title: "Code Resent",
        description: "A new verification code has been sent to your email.",
      });
    } catch (err: any) {
      console.error("Resend error:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to resend code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToCredentials = () => {
    setStep("credentials");
    setVerificationCode("");
    setExpiresAt(null);
    setTimeRemaining(0);
    setTrustDevice(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
      <div className="w-full max-w-md">
        <div className="card-elevated p-8">
          {/* Header */}
          <div className="text-center mb-8">
            {headerSettings?.logo_url ? (
              <img 
                src={headerSettings.logo_url} 
                alt="Doorasho Kaab" 
                className="h-14 max-w-[200px] object-contain mx-auto mb-4"
              />
            ) : (
              <div className="h-14 w-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-7 w-7 text-primary" />
              </div>
            )}
            <h1 className="text-2xl font-bold text-foreground">Admin Portal</h1>
            <p className="text-muted-foreground mt-2">
              {step === "credentials" 
                ? "Sign in to access the incident management dashboard"
                : "Enter the verification code sent to your email"
              }
            </p>
          </div>

          {step === "credentials" ? (
            /* Credentials Form */
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="email"
                    placeholder="admin@doorashokaab.so"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
                {errors.email && (
                  <p className="text-sm text-destructive mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-foreground mb-2">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    disabled={isLoading}
                  />
                </div>
                {errors.password && (
                  <p className="text-sm text-destructive mt-1">{errors.password}</p>
                )}
              </div>

              <div className="flex justify-end">
                <Link
                  to="/admin/forgot-password"
                  className="text-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  "Continue"
                )}
              </Button>
            </form>
          ) : (
            /* Verification Form */
            <form onSubmit={handleVerificationSubmit} className="space-y-6">
              <div className="text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  Code sent to <span className="font-medium text-foreground">{email}</span>
                </p>
                
                {timeRemaining > 0 ? (
                  <p className="text-sm text-muted-foreground mb-4">
                    Code expires in <span className="font-medium text-foreground">{formatTime(timeRemaining)}</span>
                  </p>
                ) : (
                  <p className="text-sm text-destructive mb-4">
                    Code expired. Please request a new code.
                  </p>
                )}
              </div>

              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  value={verificationCode}
                  onChange={setVerificationCode}
                  disabled={isLoading || timeRemaining === 0}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>

              {/* Trust Device Checkbox */}
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="trustDevice"
                  checked={trustDevice}
                  onCheckedChange={(checked) => setTrustDevice(checked === true)}
                  disabled={isLoading}
                />
                <label
                  htmlFor="trustDevice"
                  className="text-sm text-muted-foreground cursor-pointer select-none"
                >
                  Trust this device for 30 days
                </label>
              </div>

              <div className="space-y-3">
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading || verificationCode.length !== 6 || timeRemaining === 0}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    "Verify & Sign In"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={handleResendCode}
                  disabled={resendDisabled || isLoading}
                >
                  {resendDisabled && resendCountdown > 0
                    ? `Resend code (${resendCountdown}s)`
                    : "Resend Code"
                  }
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  className="w-full"
                  onClick={handleBackToCredentials}
                  disabled={isLoading}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to login
                </Button>
              </div>
            </form>
          )}

          {/* Footer */}
          <p className="text-center text-xs text-muted-foreground mt-6">
            Contact your administrator if you need access credentials
          </p>
        </div>

        {/* Go back home link */}
        <div className="text-center mt-4">
          <Link to="/">
            <Button variant="ghost" className="gap-2">
              <Home className="h-4 w-4" />
              Go back home
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
