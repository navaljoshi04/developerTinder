
import AppNavbar from "./AppNavbar";
import Footer from "../../pages/Footer";

export default function AppLayout({ children }) {
  return (
    <div className="min-h-screen dt-canvas flex flex-col justify-between">
      <AppNavbar />
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 py-10 md:py-12">
        {children}
      </main>
      <Footer />
    </div>
  );
}