import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, Moon, Sun, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
const services = [{
  name: "Strategy Advisory",
  href: "/services/strategy"
}, {
  name: "Operations Advisory",
  href: "/services/operations"
}, {
  name: "Health Management",
  href: "/services/health"
}, {
  name: "Human Resources",
  href: "/services/hr"
}, {
  name: "Branding & Business Dev",
  href: "/services/branding"
}, {
  name: "Digital Transformation",
  href: "/services/digital"
}, {
  name: "Personal Coaching",
  href: "/services/coaching"
}];
const navigation = [{
  name: "Home",
  href: "/"
}, {
  name: "About",
  href: "/about"
}, {
  name: "Services",
  href: "/services",
  hasDropdown: true
}, {
  name: "2026 Coaching",
  href: "/2026-coaching"
}, {
  name: "Insights",
  href: "/insights"
}, {
  name: "Contact",
  href: "/contact"
}];
export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const location = useLocation();
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);
  }, []);
  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle("dark");
  };
  const isActive = (href: string) => {
    if (href === "/") return location.pathname === "/";
    return location.pathname.startsWith(href);
  };
  return (
    <header className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-500",
      scrolled 
        ? "glass-panel shadow-elegant border-b border-border/30" 
        : "bg-transparent"
    )}>
      <nav className="container-wide">
        <div className="flex items-center justify-between h-18 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <img 
              src="/logo.png" 
              alt="Ultra Shift Limited" 
              className="h-10 md:h-12 w-auto transition-transform duration-300 group-hover:scale-105" 
              onError={e => {
                e.currentTarget.style.display = "none";
              }} 
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {navigation.map((item) => 
              item.hasDropdown ? (
                <DropdownMenu key={item.name}>
                  <DropdownMenuTrigger asChild>
                    <button className={cn(
                      "flex items-center gap-1 px-4 py-2.5 text-sm font-medium transition-all duration-300 rounded-lg",
                      isActive(item.href) 
                        ? "text-foreground bg-secondary/50" 
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
                    )}>
                      {item.name}
                      <ChevronDown className="h-4 w-4 transition-transform duration-200" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56 glass-panel border-border/50 animate-scale-in">
                    <DropdownMenuItem asChild>
                      <Link to="/services" className="w-full font-medium">
                        All Services
                      </Link>
                    </DropdownMenuItem>
                    {services.map((service) => (
                      <DropdownMenuItem key={service.href} asChild>
                        <Link to={service.href} className="w-full">
                          {service.name}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Link 
                  key={item.name} 
                  to={item.href} 
                  className={cn(
                    "px-4 py-2.5 text-sm font-medium transition-all duration-300 rounded-lg relative",
                    isActive(item.href) 
                      ? "text-foreground bg-secondary/50" 
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/30"
                  )}
                >
                  {item.name}
                </Link>
              )
            )}
          </div>

          {/* Right side actions */}
          <div className="flex items-center gap-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={toggleTheme} 
              className="hidden md:flex hover:bg-secondary/50 transition-all duration-300 rounded-lg"
            >
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            <Button asChild className="hidden md:inline-flex shadow-elegant hover:shadow-brand transition-all duration-300">
              <Link to="/contact">Book Discovery Call</Link>
            </Button>

            {/* Mobile menu button */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="lg:hidden hover:bg-secondary/50 rounded-lg" 
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isOpen && (
          <div className="lg:hidden py-6 border-t border-border/30 animate-fade-in">
            <div className="flex flex-col gap-2">
              {navigation.map((item) => (
                <Link 
                  key={item.name} 
                  to={item.href} 
                  onClick={() => setIsOpen(false)} 
                  className={cn(
                    "px-4 py-3.5 text-base font-medium rounded-xl transition-all duration-300",
                    isActive(item.href) 
                      ? "bg-secondary text-foreground" 
                      : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  )}
                >
                  {item.name}
                </Link>
              ))}
              <div className="flex items-center gap-3 px-4 pt-6 border-t border-border/30 mt-4">
                <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-lg">
                  {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
                </Button>
                <Button asChild className="flex-1 shadow-elegant">
                  <Link to="/contact" onClick={() => setIsOpen(false)}>
                    Book Discovery Call
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}