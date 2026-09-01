import {
  CalendarBlank,
  Copy,
  SignOut,
} from "@phosphor-icons/react/ssr";
import Link from "next/link";

import { signOut } from "@/app/auth/actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type AppShellProps = {
  children: React.ReactNode;
  current: "month" | "panel";
};

export function AppShell({ children, current }: AppShellProps) {
  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-3 sm:px-8">
        <p className="font-heading text-lg font-semibold tracking-tight">
          Wimm
        </p>
        <form action={signOut}>
          <button
            type="submit"
            aria-label="Déconnexion"
            className="inline-flex size-10 items-center justify-center rounded-xl text-muted-foreground hover:text-wimm-soft"
          >
            <SignOut size={22} aria-hidden />
          </button>
        </form>
      </header>
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col px-5 pb-24 sm:px-8">
        {children}
      </main>
      <nav className="fixed inset-x-0 bottom-0 border-t border-border bg-background/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2 px-5 pt-2 sm:px-8">
          <Link
            href="/"
            className={cn(
              buttonVariants({ variant: "ghost", size: "touch" }),
              "rounded-xl",
              current === "month" && "bg-wimm-deep text-wimm-soft",
            )}
          >
            <CalendarBlank
              size={20}
              weight={current === "month" ? "fill" : "regular"}
              aria-hidden
            />
            Mois
          </Link>
          <Link
            href="/panel"
            className={cn(
              buttonVariants({ variant: "ghost", size: "touch" }),
              "rounded-xl",
              current === "panel" && "bg-wimm-deep text-wimm-soft",
            )}
          >
            <Copy
              size={20}
              weight={current === "panel" ? "fill" : "regular"}
              aria-hidden
            />
            Modèle
          </Link>
        </div>
      </nav>
    </div>
  );
}
