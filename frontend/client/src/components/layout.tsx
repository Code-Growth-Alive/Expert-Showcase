import { Link, useLocation } from "wouter";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { User, FileText, LogOut, Briefcase } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { currentUser, logout } = useStore();
  const [location, setLocation] = useLocation();

  const handleLogout = () => {
    logout();
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center justify-between px-4 md:px-6">
          <Link href="/">
            <a className="flex items-center gap-2">
              <div className="h-8 w-8 rounded bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-serif font-bold text-lg">U</span>
              </div>
              <span className="text-xl font-serif font-bold tracking-tight">Urban Track AI</span>
            </a>
          </Link>

          <nav className="flex items-center gap-6">
            <Link href="/"><a className="text-sm font-medium hover:text-primary transition-colors">Find Experts</a></Link>
            
            {currentUser ? (
              <div className="flex items-center gap-4">
                <Link href="/dashboard">
                  <a className={`text-sm font-medium transition-colors ${location === '/dashboard' ? 'text-primary' : 'text-muted-foreground hover:text-primary'}`}>
                    Dashboard
                  </a>
                </Link>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                      <Avatar className="h-9 w-9 border border-border">
                        <AvatarImage src={currentUser.avatar} alt={currentUser.name} />
                        <AvatarFallback>{currentUser.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">{currentUser.name}</p>
                        <p className="text-xs leading-none text-muted-foreground font-mono mt-1">{currentUser.oxid}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setLocation("/dashboard")}>
                      <Briefcase className="mr-2 h-4 w-4" />
                      <span>Projects</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLocation("/cv-generator")}>
                      <FileText className="mr-2 h-4 w-4" />
                      <span>Certified CV</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setLocation(`/expert/${currentUser.oxid}`)}>
                      <User className="mr-2 h-4 w-4" />
                      <span>Public Profile</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Log out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">Log in</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Join Network</Button>
                </Link>
              </div>
            )}
          </nav>
        </div>
      </header>
      <main>
        {children}
      </main>
      <footer className="border-t py-6 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row px-4 md:px-6">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            © 2025 Urban Track AI. Certified Intelligence for African Development.
          </p>
        </div>
      </footer>
    </div>
  );
}
