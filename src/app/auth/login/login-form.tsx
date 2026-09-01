"use client";

import { Eye, EyeSlash } from "@phosphor-icons/react";
import { useActionState, useState } from "react";

import {
  authenticate,
  type AuthState,
} from "@/app/auth/actions";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const initialState: AuthState = {
  error: null,
  message: null,
};

const fieldClassName =
  "h-12 rounded-xl border-border bg-input text-base text-foreground md:text-base placeholder:text-muted-foreground/70";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [state, formAction, pending] = useActionState(
    authenticate,
    initialState,
  );

  return (
    <div className="flex flex-col gap-10 md:rounded-3xl md:bg-card/70 md:px-8 md:py-10 md:ring-1 md:ring-border md:backdrop-blur-sm">
      <header className="flex flex-col gap-5">
        <div className="flex h-10 w-10 items-end gap-1" aria-hidden>
          <span className="h-4 w-3 rounded-sm bg-wimm-mid/70" />
          <span className="h-7 w-3 rounded-sm bg-wimm-gradient" />
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Wimm
          </h1>
          <p className="max-w-[16rem] text-base leading-relaxed text-muted-foreground sm:max-w-none">
            Tes dépenses du mois, simplement.
          </p>
        </div>
      </header>

      <form action={formAction} className="flex flex-col gap-6">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="email" className="text-[0.8125rem]">
              Email
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="toi@email.com"
              required
              className={fieldClassName}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="password" className="text-[0.8125rem]">
              Mot de passe
            </Label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                minLength={6}
                className={cn(fieldClassName, "pr-12")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((open) => !open)}
                className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:text-wimm-soft"
                aria-label={
                  showPassword
                    ? "Masquer le mot de passe"
                    : "Afficher le mot de passe"
                }
              >
                {showPassword ? (
                  <EyeSlash size={16} aria-hidden />
                ) : (
                  <Eye size={16} aria-hidden />
                )}
              </button>
            </div>
          </div>
        </div>

        {state.error ? (
          <p className="text-sm text-destructive" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.message ? (
          <p className="text-sm text-wimm-soft" role="status">
            {state.message}
          </p>
        ) : null}

        <div className="flex flex-col gap-4">
          <button
            type="submit"
            name="intent"
            value="signin"
            disabled={pending}
            className={cn(
              buttonVariants({ size: "touch" }),
              "rounded-xl border-0 bg-wimm-gradient text-[#06150f] hover:opacity-90",
            )}
          >
            {pending ? "Connexion…" : "Connexion"}
          </button>
          <p className="text-center text-sm text-muted-foreground">
            Pas de compte ?{" "}
            <button
              type="submit"
              name="intent"
              value="signup"
              disabled={pending}
              className="font-medium text-wimm-soft underline-offset-4 hover:underline disabled:opacity-50"
            >
              Créer un compte
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}
