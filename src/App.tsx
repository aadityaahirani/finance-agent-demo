import { Menu, MessageSquare, Search } from "lucide-react";
import { useState } from "react";
import { Route, Routes, useNavigate } from "react-router-dom";
import DemoBanner from "./components/DemoBanner";
import PortfolioSidebar from "./components/PortfolioSidebar";
import ResearchPanel from "./components/ResearchPanel";
import PortfolioOverview from "./pages/PortfolioOverview";
import StockResearch from "./pages/StockResearch";
import NotFound from "./pages/NotFound";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "./components/ui/sheet";

export default function App() {
  const navigate = useNavigate();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [researchOpen, setResearchOpen] = useState(false);
  const [searchVisible, setSearchVisible] = useState(false);

  const handleSearch = (query: string) => {
    const t = query.trim().toUpperCase();
    if (t) {
      navigate(`/research/${t}`);
      setSearchVisible(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex h-14 items-center px-4 gap-4">
          {/* Mobile hamburger */}
          <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0">
              <SheetHeader className="sr-only">
                <SheetTitle>Portfolio</SheetTitle>
              </SheetHeader>
              <PortfolioSidebar />
            </SheetContent>
          </Sheet>

          {/* Logo */}
          <h1
            className="text-lg font-semibold cursor-pointer shrink-0"
            onClick={() => navigate("/")}
          >
            Finance Agent
          </h1>

          {/* Centered search */}
          <div className="flex-1 flex justify-center">
            <div className="hidden sm:flex items-center relative w-full max-w-md">
              <Search className="absolute left-3 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search for stocks..."
                className="w-full h-8 text-sm pl-9"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch((e.target as HTMLInputElement).value);
                    (e.target as HTMLInputElement).value = "";
                  }
                }}
              />
            </div>
          </div>

          {/* Mobile search toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="sm:hidden cursor-pointer"
            onClick={() => setSearchVisible(!searchVisible)}
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Research panel trigger (tablet/mobile) */}
          <Button
            variant="ghost"
            size="icon"
            className="xl:hidden cursor-pointer"
            onClick={() => setResearchOpen(true)}
          >
            <MessageSquare className="h-5 w-5" />
          </Button>
        </div>

        {/* Mobile search bar */}
        {searchVisible && (
          <div className="sm:hidden px-4 pb-3">
            <Input
              placeholder="Search for stocks..."
              className="h-8 text-sm"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSearch((e.target as HTMLInputElement).value);
                  (e.target as HTMLInputElement).value = "";
                }
              }}
            />
          </div>
        )}
      </header>

      {/* Three-panel layout */}
      <div className="flex flex-1 overflow-hidden">
        <aside className="w-56 border-r bg-muted/30 overflow-y-auto hidden lg:block shrink-0">
          <PortfolioSidebar />
        </aside>

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<PortfolioOverview />} />
            <Route path="/research/:ticker" element={<StockResearch />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>

        <aside className="w-64 border-l bg-muted/30 overflow-y-auto hidden xl:block shrink-0">
          <ResearchPanel />
        </aside>
      </div>

      {/* Mobile/tablet research panel */}
      <Sheet open={researchOpen} onOpenChange={setResearchOpen}>
        <SheetContent side="right" className="w-80 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>Research</SheetTitle>
          </SheetHeader>
          <ResearchPanel />
        </SheetContent>
      </Sheet>
    </div>
  );
}
