import Check from "lucide-react/icons/check";
import Copy from "lucide-react/icons/copy";
import Database from "lucide-react/icons/database";
import Eye from "lucide-react/icons/eye";
import EyeOff from "lucide-react/icons/eye-off";
import LockKeyhole from "lucide-react/icons/lock-keyhole";
import Moon from "lucide-react/icons/moon";
import ShieldCheck from "lucide-react/icons/shield-check";
import Sun from "lucide-react/icons/sun";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { encryptPassword } from "./utils/crypto";

const COPY_FEEDBACK_DURATION_MS = 2000;
const THEME_STORAGE_KEY = "oracle-password-encryptor-theme";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof document !== "undefined" && document.documentElement.classList.contains("dark")) {
    return "dark";
  }
  return "light";
}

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

const features = [
  {
    icon: ShieldCheck,
    title: "100% no navegador",
    description:
      "A criptografia roda inteira na sua máquina. Nenhuma senha é enviada, salva ou registrada em servidor.",
  },
  {
    icon: Database,
    title: "Feito para ODBC Oracle",
    description:
      "Gera o valor criptografado no formato esperado pelas conexões ODBC com banco de dados Oracle.",
  },
  {
    icon: LockKeyhole,
    title: "Sem conta, sem instalação",
    description:
      "Abriu, colou a senha, copiou o resultado. Nada para cadastrar e nada fica guardado depois que você fecha a aba.",
  },
];

export default function App() {
  const [plainPassword, setPlainPassword] = useState("");
  const [encryptedPassword, setEncryptedPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");
  const [copied, setCopied] = useState(false);
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  const inputRef = useRef<HTMLInputElement>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Tema continua valendo na sessão mesmo sem persistência
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#191918" : "#f5f5f3");
    }
  }, [theme]);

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
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 h-14 border-b border-border/60 bg-background/85 backdrop-blur-md sm:h-15">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-2xs">
              <LockKeyhole className="size-4" aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold tracking-tight">
              Oracle Password Encryptor
            </span>
          </div>
          <button
            type="button"
            onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
            aria-label={theme === "dark" ? "Usar tema claro" : "Usar tema escuro"}
            title={theme === "dark" ? "Tema claro" : "Tema escuro"}
            className="inline-flex size-9 items-center justify-center rounded-xl text-muted-foreground transition duration-150 hover:bg-accent/80 hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 active:scale-[0.985]"
          >
            {theme === "dark" ? (
              <Sun className="size-4" aria-hidden="true" />
            ) : (
              <Moon className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-9">
        <div className="mx-auto max-w-2xl">
          <section className="text-center">
            <h1 className="text-2xl font-semibold tracking-tight leading-snug sm:text-3xl">
              Criptografe senhas para conexões Oracle
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Ferramenta de uma tela só para gerar a senha criptografada usada em
              conexões ODBC com Oracle. Todo o processamento acontece no seu
              navegador: a senha nunca sai da sua máquina.
            </p>
          </section>

          <section className="mt-8 rounded-2xl border border-border/75 bg-card p-6 text-card-foreground shadow-xs sm:p-8">
            <form onSubmit={handleEncrypt} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="plain-password"
                  className="mb-1.5 block text-sm font-medium"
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
                    className="flex h-9 w-full rounded-xl border border-input bg-card px-3 py-1.5 pr-10 text-sm shadow-2xs transition duration-150 outline-none placeholder:text-muted-foreground/75 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/35 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                    className="absolute inset-y-0 right-0 flex items-center rounded-r-xl px-3 text-muted-foreground transition duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" aria-hidden="true" />
                    ) : (
                      <Eye className="size-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {validationError && (
                  <p
                    id="password-error"
                    role="alert"
                    className="mt-1.5 text-xs text-destructive"
                  >
                    {validationError}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-medium whitespace-nowrap text-primary-foreground shadow-2xs transition duration-150 hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50"
              >
                <LockKeyhole className="size-4" aria-hidden="true" />
                Criptografar
              </button>
            </form>

            <div className="mt-6 border-t border-border/75 pt-6">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="encrypted-password" className="text-sm font-medium">
                  Senha criptografada
                </label>
                <div className="flex items-center gap-1.5">
                  {hasContent && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className="inline-flex h-8 items-center rounded-lg px-3 text-xs font-medium text-muted-foreground transition duration-150 hover:bg-accent/80 hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 active:scale-[0.985]"
                    >
                      Limpar
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!encryptedPassword}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border/90 bg-card px-3 text-xs font-medium shadow-2xs transition duration-150 hover:bg-accent/80 hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/45 active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50"
                  >
                    {copied ? (
                      <>
                        <Check className="size-3.5 text-success" aria-hidden="true" />
                        <span className="text-success">Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" aria-hidden="true" />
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
                className="w-full resize-none rounded-xl border border-input bg-muted/60 p-3 font-mono text-sm break-all shadow-2xs transition duration-150 outline-none placeholder:font-sans placeholder:text-muted-foreground/75 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/35"
              />
            </div>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            {features.map((feature) => (
              <article
                key={feature.title}
                className="rounded-2xl border border-border/75 bg-card p-4.5 text-card-foreground shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-foreground/20 hover:shadow-sm"
              >
                <feature.icon className="size-4 text-muted-foreground" aria-hidden="true" />
                <h2 className="mt-2.5 text-sm font-semibold tracking-tight leading-snug">
                  {feature.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </article>
            ))}
          </section>

          <footer className="mt-8 pb-2 text-center text-xs text-muted-foreground">
            Projeto de{" "}
            <a
              href="https://portfolio.bkappi.com"
              target="_blank"
              rel="noreferrer"
              className="text-link underline-offset-4 transition duration-150 hover:text-link-hover hover:underline"
            >
              Bruno Kappi
            </a>{" "}
            · Código no{" "}
            <a
              href="https://github.com/BrunoKappi/oracle-password-encryptor"
              target="_blank"
              rel="noreferrer"
              className="text-link underline-offset-4 transition duration-150 hover:text-link-hover hover:underline"
            >
              GitHub
            </a>
          </footer>
        </div>
      </main>
    </div>
  );
}
