import Check from "lucide-react/icons/check";
import Copy from "lucide-react/icons/copy";
import Eye from "lucide-react/icons/eye";
import EyeOff from "lucide-react/icons/eye-off";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { encryptPassword } from "./utils/crypto";

const COPY_FEEDBACK_DURATION_MS = 2000;

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback para ambientes HTTP (intranet) onde navigator.clipboard pode ser bloqueado
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand("copy");
  } finally {
    document.body.removeChild(textarea);
  }
}

export default function App() {
  const [plainPassword, setPlainPassword] = useState("");
  const [encryptedPassword, setEncryptedPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [copied, setCopied] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const clearCopyFeedback = () => {
    if (copyTimeoutRef.current !== null) {
      window.clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = null;
    }
    setCopied(false);
  };

  const handlePasswordChange = (value: string) => {
    setPlainPassword(value);
    if (validationError && value.length > 0) {
      setValidationError("");
    }
  };

  const handleEncrypt = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!plainPassword) {
      setEncryptedPassword("");
      setValidationError("Digite a senha a ser criptografada.");
      clearCopyFeedback();
      inputRef.current?.focus();
      return;
    }

    setValidationError("");
    clearCopyFeedback();
    setEncryptedPassword(encryptPassword(plainPassword));
  };

  const handleCopy = async () => {
    if (!encryptedPassword) {
      return;
    }

    const success = await copyTextToClipboard(encryptedPassword);
    if (!success) {
      return;
    }

    clearCopyFeedback();
    setCopied(true);
    copyTimeoutRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimeoutRef.current = null;
    }, COPY_FEEDBACK_DURATION_MS);
  };

  const handleClear = () => {
    setPlainPassword("");
    setEncryptedPassword("");
    setValidationError("");
    clearCopyFeedback();
    inputRef.current?.focus();
  };

  const hasContent = Boolean(plainPassword || encryptedPassword);

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center px-4 py-8">
      <section className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <header className="mb-6">
          <h1 className="text-lg font-semibold text-slate-900">
            Criptografia de Senha
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Criptografe senhas para conexões Oracle
          </p>
        </header>

        <form onSubmit={handleEncrypt} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="plain-password"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Senha sem criptografia
            </label>
            <div className="relative">
              <input
                ref={inputRef}
                id="plain-password"
                type={showPassword ? "text" : "password"}
                value={plainPassword}
                onChange={(e) => handlePasswordChange(e.target.value)}
                autoFocus
                autoComplete="off"
                spellCheck={false}
                placeholder="Digite a senha..."
                aria-invalid={Boolean(validationError)}
                aria-describedby={validationError ? "password-error" : undefined}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10 transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 focus:outline-none focus-visible:text-slate-700 transition cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {validationError && (
              <p
                id="password-error"
                role="alert"
                className="mt-1.5 text-xs text-red-600"
              >
                {validationError}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 active:scale-[0.99] text-white text-sm font-medium rounded-lg transition cursor-pointer"
          >
            Criptografar
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="encrypted-password"
              className="text-sm font-medium text-slate-700"
            >
              Senha criptografada
            </label>
            <div className="flex items-center gap-2">
              {hasContent && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 px-2 py-1 rounded-md hover:bg-slate-100 transition cursor-pointer"
                >
                  Limpar
                </button>
              )}
              <button
                type="button"
                onClick={handleCopy}
                disabled={!encryptedPassword}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                    <span className="text-emerald-700">Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copiar</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <textarea
            id="encrypted-password"
            readOnly
            rows={3}
            value={encryptedPassword}
            placeholder="O valor criptografado aparecerá aqui..."
            onFocus={(e) => e.currentTarget.select()}
            className="w-full font-mono text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-3 break-all resize-none focus:outline-none focus:ring-2 focus:ring-slate-900/10 placeholder:font-sans placeholder:text-slate-400"
          />
        </div>
      </section>
    </main>
  );
}
