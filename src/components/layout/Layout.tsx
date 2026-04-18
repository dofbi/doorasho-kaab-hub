import { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { BottomNav } from "./BottomNav";
import { PageTransition } from "./PageTransition";
import { PullToRefresh } from "./PullToRefresh";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <PullToRefresh>
        <PageTransition>
          <main
            className="flex-1 lg:pb-0"
            style={{ paddingBottom: "calc(6rem + env(safe-area-inset-bottom))" }}
          >
            {children}
          </main>
        </PageTransition>
      </PullToRefresh>
      <Footer />
      <BottomNav />
    </div>
  );
}
