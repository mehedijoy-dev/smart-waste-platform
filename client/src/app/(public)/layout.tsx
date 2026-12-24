import ChatWidget from "@/components/ChatWidget";
import Footer from "@/components/public/Footer";
import Navbar from "@/components/public/Navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-base-200 text-base-content">
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <ChatWidget />
    </div>
  );
}
