import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export default async function Home() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const email =
    typeof data?.claims?.email === "string"
      ? data.claims.email
      : null;

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4">
      <div className="text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Wimm
        </h1>
        <p className="mt-2 text-muted-foreground">
          {email
            ? `Connecté en tant que ${email}`
            : "Connecté"}
        </p>
      </div>
      <form action={signOut}>
        <Button type="submit" variant="outline">
          Déconnexion
        </Button>
      </form>
    </div>
  );
}
