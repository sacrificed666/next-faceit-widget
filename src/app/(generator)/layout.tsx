import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function GeneratorLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main
        id="main-content"
        className="max-w-400 w-full mx-auto px-3 md:px-5 py-2 md:py-3 flex-1 flex flex-col"
      >
        {children}
      </main>
      <Footer />
    </>
  );
}
