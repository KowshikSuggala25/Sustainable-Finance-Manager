import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Auth } from "@/pages/Auth";
import { Dashboard } from "@/components/Dashboard";
import { Transactions } from "@/pages/Transactions";
import { AddTransaction } from "@/pages/AddTransaction";
import { Profile } from "@/pages/Profile";
import { Accounts } from "@/pages/Accounts";
import { CarbonFootprint } from "@/pages/CarbonFootprint";
import { Settings } from "@/pages/Settings";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  LayoutDashboard,
  Receipt,
  PlusCircle,
  User,
  Wallet,
  Leaf,
  Settings as SettingsIcon,
  Menu,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ThemeProvider";
import { FinancialChatbot } from "@/components/FinancialChatbot";
import { Moon, Sun } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export const SinglePageApp = () => {
  const { user, loading, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isMobile && ["accounts", "carbon", "settings"].includes(activeTab)) {
      setActiveTab("profile");
    }
  }, [isMobile, activeTab]);

  const mobileMenuItems = [
    { value: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { value: "transactions", label: "Transactions", icon: Receipt },
    { value: "add", label: "Add Transaction", icon: PlusCircle },
    { value: "profile", label: "Profile", icon: User },
    { value: "accounts", label: "Accounts", icon: Wallet },
    { value: "carbon", label: "Carbon Footprint", icon: Leaf },
    { value: "settings", label: "Settings", icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between px-4 sm:h-16">
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Go to dashboard"
              className="cursor-pointer rounded-sm text-left font-bold text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-xl"
              onClick={() => {
                setActiveTab("dashboard");
                setMobileMenuOpen(false);
              }}
            >
              <span className="sm:hidden">₹ Finance</span>
              <span className="hidden sm:inline">₹ Finance Manager</span>
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden"
                  aria-label="Open navigation menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="left"
                className="w-[min(18rem,85vw)] p-0"
              >
                <SheetHeader className="border-b px-4 py-4 text-left">
                  <SheetTitle>₹ Finance</SheetTitle>
                </SheetHeader>
                <nav className="grid gap-1 p-3">
                  {mobileMenuItems.map((item) => (
                    <Button
                      key={item.value}
                      variant={activeTab === item.value ? "secondary" : "ghost"}
                      className="h-11 w-full justify-start gap-3 px-3"
                      onClick={() => {
                        setActiveTab(item.value);
                        setMobileMenuOpen(false);
                      }}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                    </Button>
                  ))}
                  <div className="my-2 border-t" />
                  <Button
                    variant="ghost"
                    className="h-11 w-full justify-start gap-3 px-3"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut();
                    }}
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </Button>
                </nav>
              </SheetContent>
            </Sheet>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </Button>
            <Button variant="outline" onClick={signOut} className="hidden md:inline-flex">
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <main className="container px-4 py-4 sm:py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="hidden md:grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="dashboard" className="flex flex-col gap-1 whitespace-normal py-2 text-xs sm:flex-row sm:gap-2 sm:py-1.5 sm:text-sm">
              <LayoutDashboard className="h-4 w-4" />
              <span>Dashboard</span>
            </TabsTrigger>
            <TabsTrigger
              value="transactions"
              className="flex flex-col gap-1 whitespace-normal py-2 text-xs sm:flex-row sm:gap-2 sm:py-1.5 sm:text-sm"
            >
              <Receipt className="h-4 w-4" />
              <span className="sm:hidden">Activity</span>
              <span className="hidden sm:inline">Transactions</span>
            </TabsTrigger>
            <TabsTrigger value="add" className="flex flex-col gap-1 whitespace-normal py-2 text-xs sm:flex-row sm:gap-2 sm:py-1.5 sm:text-sm">
              <PlusCircle className="h-4 w-4" />
              <span>Add</span>
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex flex-col gap-1 whitespace-normal py-2 text-xs sm:flex-row sm:gap-2 sm:py-1.5 sm:text-sm">
              <User className="h-4 w-4" />
              <span>Profile</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="mt-0">
            <Dashboard onNavigate={setActiveTab} />
          </TabsContent>

          <TabsContent value="transactions" className="mt-0">
            <Transactions />
          </TabsContent>

          <TabsContent value="add" className="mt-0">
            <AddTransaction />
          </TabsContent>

          <TabsContent value="profile" className="mt-0">
            <Profile />
          </TabsContent>

          <TabsContent value="accounts" className="mt-0">
            <Accounts />
          </TabsContent>

          <TabsContent value="carbon" className="mt-0">
            <CarbonFootprint />
          </TabsContent>

          <TabsContent value="settings" className="mt-0">
            <Settings />
          </TabsContent>
        </Tabs>
      </main>
      <FinancialChatbot />
    </div>
  );
};
