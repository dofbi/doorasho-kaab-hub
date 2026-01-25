import { forwardRef } from "react";
import { Link } from "react-router-dom";
import { Vote, Facebook, Twitter, Mail, Phone } from "lucide-react";

const footerLinks = {
  platform: [
    { name: "Learn", href: "/learn" },
    { name: "Voter Guide", href: "/voter-guide" },
    { name: "Report Incident", href: "/report" },
    { name: "Track Case", href: "/track" },
  ],
  resources: [
    { name: "Election Laws", href: "/resources" },
    { name: "Polling Stations", href: "/voter-guide" },
    { name: "Updates", href: "/updates" },
    { name: "FAQ", href: "/resources" },
  ],
  legal: [
    { name: "Privacy Policy", href: "/policies/privacy" },
    { name: "Terms of Use", href: "/policies/terms" },
    { name: "Accessibility", href: "/policies/accessibility" },
  ],
};

export const Footer = forwardRef<HTMLElement>(function Footer(_, ref) {
  return (
    <footer ref={ref} className="bg-primary text-primary-foreground">
      <div className="container-app py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-foreground/10">
                <Vote className="h-6 w-6" />
              </div>
              <span className="text-xl font-bold">Doorasho Kaab</span>
            </Link>
            <p className="text-sm text-primary-foreground/70 max-w-xs">
              Empowering citizens through civic education and transparent election processes.
            </p>
            <div className="flex gap-3">
              <a href="#" className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="#" className="p-2 rounded-lg bg-primary-foreground/10 hover:bg-primary-foreground/20 transition-colors">
                <Mail className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Platform</h3>
            <ul className="space-y-3">
              {footerLinks.platform.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Resources</h3>
            <ul className="space-y-3">
              {footerLinks.resources.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider mb-4">Contact</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-primary-foreground/70">
                <Phone className="h-4 w-4" />
                <span>+252 123 456 789</span>
              </li>
              <li className="flex items-center gap-2 text-sm text-primary-foreground/70">
                <Mail className="h-4 w-4" />
                <span>info@doorashokaab.so</span>
              </li>
            </ul>
            <div className="mt-6 space-y-2">
              {footerLinks.legal.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className="block text-sm text-primary-foreground/70 hover:text-primary-foreground transition-colors"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-primary-foreground/10">
          <p className="text-center text-sm text-primary-foreground/60">
            © {new Date().getFullYear()} Doorasho Kaab. All rights reserved. An initiative for transparent elections.
          </p>
        </div>
      </div>
    </footer>
  );
});
