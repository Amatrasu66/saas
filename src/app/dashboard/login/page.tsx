import { useState } from "react";
import { toast } from "sonner";
import { GoogleIcon, WrenchIcon } from "@/components/icons";
import { signIn } from "@/lib/auth-client";

export default function LoginPage() {
  const [redirecting, setRedirecting] = useState(false);

  async function continueWithGoogle() {
    setRedirecting(true);
    try {
      const { error } = await signIn.social({ provider: "google", callbackURL: "/dashboard" });
      if (error) throw new Error(error.message || "Google sign-in failed");
    } catch (error) {
      setRedirecting(false);
      toast.error(error instanceof Error ? error.message : "Google sign-in failed");
    }
  }

  return (
    <div className="screen s-login">
      <div className="body">
        <div className="brand">
          <div className="mark"><WrenchIcon /></div>
          <span>Bhogal</span>
          <p>Inventory, billing &amp; service jobs for your workshop.</p>
        </div>
        <button type="button" className={`btn-google${redirecting ? " is-done" : ""}`} disabled={redirecting} onClick={continueWithGoogle}>
          <GoogleIcon />
          <span className="morph"><span>Continue with Google</span><span>Redirecting…</span></span>
        </button>
      </div>
    </div>
  );
}
