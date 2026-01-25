"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Loader2,
  Mail,
  KeyRound,
  RefreshCw,
  CheckCircle,
  ArrowLeft,
} from "lucide-react";

type Step = "email" | "verify" | "success";

const OtpLoginPage = () => {
  const router = useRouter();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);

  // Code input state
  const [verificationCode, setVerificationCode] = useState([
    "",
    "",
    "",
    "",
    "",
    "",
  ]);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Erro ao enviar código");
      }

      // If we got a token, save it and proceed
      if (data.token) {
        setToken(data.token);
        setStep("verify");
      }
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Erro ao enviar código";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCodeChange = (index: number, value: string) => {
    if (value && !/^\d$/.test(value)) return;

    const newCode = [...verificationCode];
    newCode[index] = value;
    setVerificationCode(newCode);
    setError(null);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !verificationCode[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (pastedData) {
      const newCode = [...verificationCode];
      for (let i = 0; i < pastedData.length; i++) {
        newCode[i] = pastedData[i];
      }
      setVerificationCode(newCode);
      const nextEmpty = newCode.findIndex((c) => !c);
      inputRefs.current[nextEmpty === -1 ? 5 : nextEmpty]?.focus();
    }
  };

  const handleVerifyCode = async () => {
    const code = verificationCode.join("");

    if (code.length !== 6) {
      setError("Digite o código completo de 6 dígitos");
      return;
    }

    if (!token) {
      setError("Token expirado. Solicite um novo código.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          code,
        }),
      });

      const data = await response.json();

      console.log("OTP Verify Response:", data);

      if (!response.ok) {
        throw new Error(data.error || "Código inválido");
      }

      setStep("success");
      toast.success("Login confirmado! Redirecionando...");

      // Navigate to dashboard immediately
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Código inválido ou expirado";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsResending(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/otp/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error();

      if (data.token) {
        setToken(data.token);
      }

      // Clear the code inputs
      setVerificationCode(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();

      toast.success("Novo código enviado!");
    } catch {
      setError("Erro ao reenviar código");
    } finally {
      setIsResending(false);
    }
  };

  // Success state
  if (step === "success") {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="container max-w-md mx-auto px-4">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
                <CheckCircle className="h-8 w-8 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-2xl font-bold">Sucesso!</CardTitle>
              <CardDescription>
                Você está sendo redirecionado para o sistema...
              </CardDescription>
            </CardHeader>
            <CardContent className="flex justify-center py-6">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Verify code step
  if (step === "verify") {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="container max-w-md mx-auto px-4">
          <Card className="shadow-lg">
            <CardHeader className="text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                <KeyRound className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl font-bold">
                Digite o Código
              </CardTitle>
              <CardDescription>
                Enviamos um código de 6 dígitos para seu e-mail
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Email sent to */}
              <div className="text-center p-3 bg-primary/5 rounded-lg border border-primary/20">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  <span>Código enviado para</span>
                </div>
                <p className="font-semibold text-primary">{email}</p>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Code input */}
              <div className="space-y-3">
                <Label className="text-center block">
                  Código de Verificação
                </Label>
                <div className="flex justify-center gap-2">
                  {verificationCode.map((digit, index) => (
                    <Input
                      key={index}
                      ref={(el) => {
                        inputRefs.current[index] = el;
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleCodeChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      onPaste={index === 0 ? handlePaste : undefined}
                      className="w-12 h-14 text-center text-2xl font-bold border-2 focus:border-primary focus:ring-primary"
                      disabled={isLoading}
                    />
                  ))}
                </div>
              </div>

              <Button
                type="button"
                onClick={handleVerifyCode}
                className="w-full"
                disabled={isLoading || verificationCode.join("").length !== 6}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Verificando...
                  </>
                ) : (
                  "Entrar"
                )}
              </Button>

              {/* Resend code */}
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isResending}
                  className="text-sm text-primary hover:text-primary/80 font-medium inline-flex items-center gap-1"
                >
                  {isResending ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Reenviando...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3 w-3" />
                      Reenviar código
                    </>
                  )}
                </button>
              </div>
            </CardContent>
            <CardFooter className="flex justify-center">
              <button
                type="button"
                onClick={() => setStep("email")}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Usar outro e-mail
              </button>
            </CardFooter>
          </Card>
        </div>
      </div>
    );
  }

  // Email step (default)
  return (
    <div className="flex-1 flex items-center justify-center p-4">
      <div className="container max-w-md mx-auto px-4">
        <Card className="shadow-lg">
          <CardHeader className="space-y-1 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
              <Mail className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl font-bold">
              Entrar com Código
            </CardTitle>
            <CardDescription>
              Digite seu e-mail para receber um código de acesso
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  "Enviar Código"
                )}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center">
              <Link
                href="/login"
                className="text-primary hover:text-primary/80 font-medium"
              >
                <ArrowLeft className="mr-1 inline h-4 w-4" />
                Voltar para o Login
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default OtpLoginPage;
