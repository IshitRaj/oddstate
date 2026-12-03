import type { ReactNode } from "react";
import { Footer } from "@/components/footer/footer";
import { footerData } from "@/components/footer/footer-data";
import { Navigation } from "@/components/navigation/navigation";
import type { ActiveRoute } from "@/components/navigation/navigation";
import { ScrollRevealObserver } from "@/components/scroll-reveal-observer";

export function PageShell({
  activeRoute = "none",
  children,
}: {
  activeRoute?: ActiveRoute;
  children: ReactNode;
}) {
  return (
    <>
      <Navigation activeRoute={activeRoute} />
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <Footer
        data={footerData}
        brandHref={activeRoute === "home" ? "#main-content" : "/"}
      />
      <ScrollRevealObserver />
    </>
  );
}
