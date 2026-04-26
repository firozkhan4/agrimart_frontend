import { TrendingUp, Mail, Phone, MapPin, ExternalLink } from "lucide-react";

// Pro-tip: Move static links outside the component to prevent re-renders
const PLATFORM_LINKS = [
  { name: "Marketplace", href: "/market" },
  { name: "Supply Chain", href: "/supply" },
  { name: "Pricing Data", href: "/pricing" },
  { name: "Sustainability", href: "/green" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-12 mb-12">
          {/* Brand Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="bg-emerald-600 p-1.5 rounded-lg">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-slate-900">
                AgriMart
              </span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xs">
              Empowering the agricultural community with real-time market data,
              inventory management, and seamless trade tools.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5">Platform</h4>
            <ul className="space-y-3 text-sm">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-slate-500 hover:text-emerald-600 transition-colors flex items-center gap-1 group"
                  >
                    {link.name}
                    <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Section */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5">Support</h4>
            <ul className="space-y-3 text-sm text-slate-500">
              {["Help Center", "Safety Guides", "Terms", "Privacy"].map(
                (item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="hover:text-emerald-600 transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          {/* Contact Section */}
          <div>
            <h4 className="text-slate-900 font-bold mb-5">Contact Us</h4>
            <ul className="space-y-4 text-sm text-slate-500">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 mt-0.5 text-emerald-600" />
                <a
                  href="mailto:support@agrimart.io"
                  className="hover:underline"
                >
                  support@agrimart.io
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 mt-0.5 text-emerald-600" />
                <span>+91 (800) AGRI-HELP</span>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 text-emerald-600" />
                <span>Agri-Hub, New Delhi, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-400 text-xs text-center md:text-left">
            © {currentYear} AgriMart Platform. <br className="md:hidden" />{" "}
            Built for the future of farming.
          </p>

          {/* <div className="flex items-center gap-5">
            {[
              { Icon: Twitter, label: "Twitter" },
              { Icon: Facebook, label: "Facebook" },
              { Icon: Github, label: "Github" },
            ].map(({ Icon, label }) => (
              <a
                key={label}
                href="#"
                aria-label={label}
                className="text-slate-400 hover:text-emerald-600 transition-all transform hover:scale-110"
              >
                <Icon className="w-5 h-5" />
              </a>
            ))}
          </div> */}
        </div>
      </div>
    </footer>
  );
}
