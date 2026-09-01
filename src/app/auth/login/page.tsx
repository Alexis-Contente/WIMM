import { LoginForm } from "@/app/auth/login/login-form";

export default function LoginPage() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgb(31_107_74_/_0.38)_0%,_transparent_52%)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,_rgb(13_42_31_/_0.45),_transparent)]"
      />
      <div className="relative mx-auto flex w-full max-w-[24rem] flex-1 flex-col justify-center px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] sm:max-w-[26rem] sm:px-8 md:max-w-[28rem] md:py-16 lg:max-w-[30rem]">
        <LoginForm />
      </div>
    </main>
  );
}
