import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Linkedin, Instagram, Facebook } from "lucide-react";
import ultrashiftLogo from "@/assets/ultrashift-logo.jpg";

const services = [
  { name: "Strategy Advisory", href: "/services/strategy" },
  { name: "Operations Advisory", href: "/services/operations" },
  { name: "Health Management", href: "/services/health" },
  { name: "Human Resources", href: "/services/hr" },
  { name: "Branding & Business Dev", href: "/services/branding" },
  { name: "Digital Transformation", href: "/services/digital" },
  { name: "Personal Coaching", href: "/services/coaching" },
];

const company = [
  { name: "About Us", href: "/about" },
  { name: "Our Services", href: "/services" },
  { name: "Clarity Lab", href: "/clarity-lab" },
  { name: "Insights", href: "/insights" },
  { name: "Contact", href: "/contact" },
];

export function Footer() {
  return (
    <footer className="relative bg-primary text-primary-foreground overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-blue/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-green/10 rounded-full blur-3xl" />
      </div>

      <div className="container-wide section-padding relative">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-6 group">
              <img 
                src={ultrashiftLogo} 
                alt="Ultrashift Limited" 
                className="h-12 w-auto transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
            <p className="text-primary-foreground/80 mb-6 leading-relaxed text-sm">
              Empowering businesses and individuals to achieve unparalleled performance through clarity, structured systems, and optimized strategies.
            </p>
            <p className="text-sm font-semibold italic text-brand-yellow">
              "Shift to Clarity. Elevate Performance."
            </p>
          </div>

          {/* Services Column */}
          <div>
            <h4 className="font-heading font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-1 h-5 bg-brand-green rounded-full" />
              Services
            </h4>
            <ul className="space-y-3">
              {services.map((service) => (
                <li key={service.href}>
                  <Link
                    to={service.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground hover:translate-x-1 transition-all duration-300 text-sm inline-block"
                  >
                    {service.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h4 className="font-heading font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-1 h-5 bg-brand-blue rounded-full" />
              Company
            </h4>
            <ul className="space-y-3">
              {company.map((item) => (
                <li key={item.href}>
                  <Link
                    to={item.href}
                    className="text-primary-foreground/70 hover:text-primary-foreground hover:translate-x-1 transition-all duration-300 text-sm inline-block"
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div>
            <h4 className="font-heading font-semibold text-lg mb-6 flex items-center gap-2">
              <span className="w-1 h-5 bg-brand-red rounded-full" />
              Contact Us
            </h4>
            <ul className="space-y-4">
              <li>
                <a
                  href="mailto:Folucounsellor@gmail.com"
                  className="flex items-start gap-3 text-primary-foreground/70 hover:text-primary-foreground transition-all duration-300 text-sm group"
                >
                  <Mail className="h-5 w-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span>Folucounsellor@gmail.com</span>
                </a>
              </li>
              <li>
                <a
                  href="mailto:admin@ultrashiftltd.com"
                  className="flex items-start gap-3 text-primary-foreground/70 hover:text-primary-foreground transition-all duration-300 text-sm group"
                >
                  <Mail className="h-5 w-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span>admin@ultrashiftltd.com</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+2348035824748"
                  className="flex items-start gap-3 text-primary-foreground/70 hover:text-primary-foreground transition-all duration-300 text-sm group"
                >
                  <Phone className="h-5 w-5 flex-shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <span>+234 803 582 4748</span>
                </a>
              </li>
              <li className="flex items-start gap-3 text-primary-foreground/70 text-sm">
                <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span>
                  House 16, Road J, Forthright Garden Estate, Magboro, Ogun State, Nigeria
                </span>
              </li>
            </ul>

            {/* Social Links */}
            <div className="flex items-center gap-3 mt-8">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-primary-foreground/10 hover:bg-brand-blue/30 flex items-center justify-center transition-all duration-300 hover:scale-110"
              >
                <Linkedin className="h-5 w-5" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-primary-foreground/10 hover:bg-brand-red/30 flex items-center justify-center transition-all duration-300 hover:scale-110"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-primary-foreground/10 hover:bg-brand-blue/30 flex items-center justify-center transition-all duration-300 hover:scale-110"
              >
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-primary-foreground/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-primary-foreground/50 text-sm">
              © {new Date().getFullYear()} Ultrashift Limited. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm">
              <Link
                to="/clarity-lab/sign-in?next=/clarity-lab/admin"
                className="text-primary-foreground/50 hover:text-primary-foreground transition-colors"
              >
                Clarity Lab admin
              </Link>
              <Link
                to="/privacy"
                className="text-primary-foreground/50 hover:text-primary-foreground transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className="text-primary-foreground/50 hover:text-primary-foreground transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
