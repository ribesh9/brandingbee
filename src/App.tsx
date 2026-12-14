import React, { useState, useEffect, useRef } from "react";
import {
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Building2,
  FolderOpen,
  Download,
  Eye,
  Search,
  ImageOff,
  MapPin,
  Mail,
  MessageCircle,
  ExternalLink,
  Send,
  TrendingUp,
  Globe,
  Palette,
  Film,
  Layers,
  Maximize2,
  CheckCircle2,
  Facebook,
  Instagram,
  Music2,
  Linkedin,
} from "lucide-react";
import type { RouteKey, ServiceItem, SocialLink, ProjectItem, ContentAsset } from "./types/site";
import { SITE_CONFIG, CLIENTS, SERVICES, PROJECTS, GALLERY_ITEMS, DEFAULT_ASSETS } from "./data/siteData";
import { fetchContentAssetsFromCMS, submitInquiry } from "./services/cmsApi";
import HoneycombBackground from "./components/HoneycombBackground";

const SOCIALS = SITE_CONFIG.socials;

function ServiceIcon({ name }: { name: ServiceItem["icon"] }) {
  switch (name) {
    case "trending-up":
      return <TrendingUp className="w-5 h-5" />;
    case "globe":
      return <Globe className="w-5 h-5" />;
    case "search":
      return <Search className="w-5 h-5" />;
    case "palette":
      return <Palette className="w-5 h-5" />;
    case "film":
      return <Film className="w-5 h-5" />;
    case "layers":
      return <Layers className="w-5 h-5" />;
  }
}

function SocialIcon({ name }: { name: SocialLink["key"] }) {
  switch (name) {
    case "facebook":
      return <Facebook className="w-3.5 h-3.5" />;
    case "instagram":
      return <Instagram className="w-3.5 h-3.5" />;
    case "tiktok":
      return <Music2 className="w-3.5 h-3.5" />;
    case "whatsapp":
      return <MessageCircle className="w-3.5 h-3.5" />;
    case "linkedin":
      return <Linkedin className="w-3.5 h-3.5" />;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteKey>("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [workFilter, setWorkFilter] = useState("All");
  const [galleryFilter, setGalleryFilter] = useState("All Designs");
  const [assetFilter, setAssetFilter] = useState("All");
  const [clientFilter, setClientFilter] = useState("All Clients");
  const [assetSearch, setAssetSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [clientDirectorySearch, setClientDirectorySearch] = useState("");
  const [clientDetailCategory, setClientDetailCategory] = useState("All");

  const [assets, setAssets] = useState<ContentAsset[]>(DEFAULT_ASSETS);

  const clientOptions = ["All Clients", ...Array.from(new Set(assets.map((a) => a.clientName)))];

  const servicesRef = useRef<HTMLDivElement | null>(null);

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [lightbox, setLightbox] = useState<{
    title: string;
    category: string;
    image: string;
    asset?: ContentAsset;
  } | null>(null);

  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    service: "Full 360° Marketing Package",
    message: "",
  });

  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    fetchContentAssetsFromCMS().then((remote) => {
      if (remote && remote.length > 0) setAssets(remote);
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(id);
  }, [toast]);

  const navigate = (next: RouteKey) => {
    setMobileOpen(false);
    setRoute(next);
    if (next === "services") {
      setTimeout(() => {
        servicesRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const normalizeClient = (name: string) =>
    name.toLowerCase().replace(/pvt\.?\s*ltd\.?/g, "").replace(/[^a-z0-9]/g, "");

  const getClientAssets = (clientName: string) => {
    const target = normalizeClient(clientName);
    return assets.filter((a) => normalizeClient(a.clientName || "") === target);
  };

  const getClientProject = (clientName: string) => {
    const target = normalizeClient(clientName);
    return PROJECTS.find((p) => normalizeClient(p.client) === target) || null;
  };

  const openClientPage = (clientName: string) => {
    setSelectedClient(clientName);
    setClientDetailCategory("All");
    setSelectedProject(null);
    setMobileOpen(false);
    setRoute("clients");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const triggerDownload = (asset: ContentAsset) => {
    const a = document.createElement("a");
    a.href = asset.image;
    a.download = asset.filename || "branding-bee-asset.png";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setToast(`Downloading ${asset.title}`);
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mode = await submitInquiry(contactForm);
    if (mode === "mailto") {
      const subject = encodeURIComponent(`Website Inquiry: ${contactForm.service} — ${contactForm.name}`);
      const body = encodeURIComponent(
        `Name: ${contactForm.name}\nEmail: ${contactForm.email}\nPhone: ${contactForm.phone}\nCompany: ${contactForm.company || "N/A"}\nService: ${contactForm.service}\n\n${contactForm.message}`
      );
      window.location.href = `mailto:${SITE_CONFIG.email}?subject=${subject}&body=${body}`;
      setToast(`Opening your email app to send to ${SITE_CONFIG.email}`);
    } else {
      setToast(`Thanks ${contactForm.name}! Your inquiry has been sent.`);
    }
    setContactForm({
      name: "",
      email: "",
      phone: "",
      company: "",
      service: "Full 360° Marketing Package",
      message: "",
    });
  };

  const filteredProjects =
    workFilter === "All" ? PROJECTS : PROJECTS.filter((p) => p.category.toLowerCase().includes(workFilter.toLowerCase()));

  const filteredGallery =
    galleryFilter === "All Designs"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((g) => g.category === galleryFilter);

  const filteredAssets = assets.filter((a) => {
    const q = assetSearch.trim().toLowerCase();
    const matchClient = clientFilter === "All Clients" || a.clientName === clientFilter;
    const matchCat = assetFilter === "All" || a.category === assetFilter;
    const matchQ =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.clientName.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q);
    return matchClient && matchCat && matchQ;
  });

  const navItems: { key: RouteKey; label: string; badge?: string }[] = [
    { key: "home", label: "Home" },
    { key: "services", label: "Services" },
    { key: "clients", label: "Clients" },
    { key: "work", label: "Our Work" },
    { key: "gallery", label: "Gallery" },
    { key: "assets", label: "Content Assets", badge: "Free" },
    { key: "contact", label: "Contact Us" },
  ];

  const activePage: Exclude<RouteKey, "services"> = route === "services" ? "home" : route;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0D] text-[#FAFAFA] font-sans antialiased selection:bg-amber-500 selection:text-black">
      {/* Sticky Header — Zero "Start a Project" buttons */}
      <header className="sticky top-0 z-40 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigate("home")}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <span className="w-12 h-9 rounded-lg bg-transparent flex items-center justify-center overflow-hidden shrink-0 ring-1 ring-amber-500/40 group-hover:ring-yellow-400 transition-all">
              <img
                src="/images/Logo%20Branding%20Bee.png"
                alt="Branding Bee logo"
                className="w-full h-full object-contain"
              />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-bold text-white text-base tracking-tight">
                branding<span className="text-amber-400">bee</span>
              </span>
              <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                Pvt. Ltd. • Kathmandu
              </span>
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-300">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => { if (item.key === "clients") setSelectedClient(null); navigate(item.key); }}
                className={`flex items-center gap-1.5 transition-colors hover:text-amber-400 ${
                  route === item.key ? "text-yellow-400" : ""
                }`}
              >
                <span>{item.label}</span>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-semibold uppercase rounded bg-amber-500/20 text-amber-400">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="md:hidden p-2 rounded-lg border border-white/10 text-zinc-200 hover:border-amber-500/50 hover:text-amber-400"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-white/10 bg-[#141418] px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => { if (item.key === "clients") setSelectedClient(null); navigate(item.key); }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-white/5 hover:text-amber-400 ${
                  route === item.key ? "text-yellow-400 bg-white/5" : "text-zinc-200"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ==================== HOME ==================== */}
        {activePage === "home" && (
          <div>
            <div className="relative overflow-hidden border-b border-white/10">
              <HoneycombBackground />
              <div className="absolute inset-0 bg-gradient-to-b from-amber-500/10 via-transparent to-[#0B0B0D] pointer-events-none" />
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 relative z-10">
                <div className="max-w-3xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold tracking-wide mb-6">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    360° Digital Marketing &amp; Creative Agency • Kathmandu, Nepal
                  </div>
                  <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.08]">
                    We Build Brands That{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-300">
                      Buzz, Rank, and Convert.
                    </span>
                  </h1>
                  <p className="mt-6 text-base sm:text-lg text-zinc-300 leading-relaxed max-w-2xl">
                    From high-impact graphic design and video editing to SEO/AEO, website
                    development, and full-funnel digital marketing—Branding Bee Pvt. Ltd. is your
                    360° growth partner in Nepal.
                  </p>
                  <div className="mt-8 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => navigate("work")}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-500 hover:bg-yellow-400 text-black font-bold text-sm transition-all shadow-lg shadow-amber-500/20"
                    >
                      <span>Explore Our Work</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("assets")}
                      className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1C1C22] hover:bg-zinc-800 border border-white/15 text-white font-semibold text-sm transition-all"
                    >
                      <Download className="w-4 h-4 text-amber-400" />
                      <span>Free Content Assets</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Clients */}
            <div className="border-b border-white/10 bg-[#141418]/60">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <p className="text-center text-xs font-semibold uppercase tracking-[0.22em] text-zinc-400 mb-6">
                  Trusted By Leading Brands
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {CLIENTS.map((client) => (
                    <button
                      key={client}
                      type="button"
                      onClick={() => openClientPage(client)}
                      title={`View creatives for ${client}`}
                      className="px-4 py-3.5 rounded-xl bg-[#0B0B0D]/80 border border-white/10 hover:border-amber-500/50 text-center text-xs sm:text-sm font-semibold text-zinc-300 hover:text-amber-400 transition-colors flex items-center justify-center cursor-pointer"
                    >
                      {client}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Services */}
            <div ref={servicesRef} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                    360° Marketing Solutions
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                    Our Services
                  </h2>
                </div>
                <p className="text-sm text-zinc-400 max-w-md">
                  Strategy, creative production, and measurable digital growth—aligned under one roof.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {SERVICES.map((s) => (
                  <div
                    key={s.title}
                    className="p-6 rounded-2xl bg-[#141418] border border-white/10 hover:border-amber-500/40 transition-all group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center mb-4 group-hover:bg-amber-500 group-hover:text-black transition-colors">
                      <ServiceIcon name={s.icon} />
                    </div>
                    <h3 className="text-lg font-bold text-white">{s.title}</h3>
                    <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{s.desc}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {s.tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-1 rounded-md bg-white/5 text-[11px] font-medium text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Featured Work */}
            <div className="bg-[#141418]/50 border-y border-white/10">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                      Selected Clients
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                      Featured Work
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate("work")}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-400 hover:text-yellow-300 transition-colors"
                  >
                    <span>View All Clients</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {PROJECTS.slice(0, 4).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProject(p)}
                      className="text-left group rounded-2xl overflow-hidden bg-[#0B0B0D] border border-white/10 hover:border-amber-500/40 transition-all"
                    >
                      <div className="h-52 overflow-hidden bg-[#1C1C22]">
                        <img
                          src={p.image}
                          alt={p.client}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-5">
                        <span className="text-xs font-semibold text-amber-400">{p.category}</span>
                        <h3 className="mt-1 text-xl font-bold text-white group-hover:text-amber-400 transition-colors">
                          {p.client}
                        </h3>
                        <p className="mt-1.5 text-sm text-zinc-400">{p.summary}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Process */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
              <div className="text-center max-w-2xl mx-auto mb-12">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                  How We Work
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  A Clear 360° Process
                </h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[
                  { n: "01", t: "Discover", d: "We audit your brand, audience, competitors, and current digital footprint." },
                  { n: "02", t: "Strategize", d: "We map clear channel, SEO/AEO, ad funnel, and creative goals." },
                  { n: "03", t: "Create", d: "We design visuals, edit videos, build websites, and launch campaigns." },
                  { n: "04", t: "Scale", d: "We track analytics, optimize ROI, and compound long-term brand growth." },
                ].map((step) => (
                  <div key={step.n} className="p-6 rounded-2xl bg-[#141418] border border-white/10">
                    <span className="text-xs font-bold text-amber-400 tracking-widest">{step.n}</span>
                    <h3 className="mt-2 text-lg font-bold text-white">{step.t}</h3>
                    <p className="mt-2 text-sm text-zinc-400 leading-relaxed">{step.d}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
              <div className="rounded-3xl bg-gradient-to-r from-amber-500 to-yellow-400 p-8 sm:p-12 text-black flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-2xl shadow-amber-500/20">
                <div className="max-w-xl">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-black/70 mb-2">
                    Let&apos;s Talk Growth
                  </p>
                  <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                    Ready to grow your brand?
                  </h2>
                  <p className="mt-2 text-sm sm:text-base text-black/80 font-medium">
                    Reach our team in Maitighar, Kathmandu or email{" "}
                    <a href="mailto:business@brandingbee.org" className="underline font-bold">
                      business@brandingbee.org
                    </a>
                    .
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate("contact")}
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-black hover:bg-zinc-900 text-amber-400 font-bold text-sm transition-colors shrink-0"
                >
                  <span>Contact Us</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================== CLIENTS & CLIENT CREATIVES ==================== */}
        {activePage === "clients" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            {!selectedClient ? (
              <>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                  <div className="max-w-2xl">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                      Client Creative Folders
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                      Clients
                    </h1>
                    <p className="mt-3 text-zinc-400 text-base">
                      Click any client below to view and download creatives and campaign assets
                      dedicated to that brand.
                    </p>
                  </div>
                  <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={clientDirectorySearch}
                      onChange={(e) => setClientDirectorySearch(e.target.value)}
                      placeholder="Search 24 clients..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141418] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {CLIENTS.filter((name) => {
                    const q = clientDirectorySearch.trim().toLowerCase();
                    if (!q) return true;
                    const proj = getClientProject(name);
                    return (
                      name.toLowerCase().includes(q) ||
                      (proj?.industry.toLowerCase().includes(q) ?? false) ||
                      (proj?.category.toLowerCase().includes(q) ?? false)
                    );
                  }).map((client) => {
                    const proj = getClientProject(client);
                    const count = getClientAssets(client).length;
                    return (
                      <button
                        key={client}
                        type="button"
                        onClick={() => openClientPage(client)}
                        className="text-left group p-6 rounded-2xl bg-[#141418] border border-white/10 hover:border-amber-500/50 transition-all flex flex-col justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-black transition-colors">
                              <Building2 className="w-5 h-5" />
                            </span>
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/5 border border-white/10 text-zinc-300">
                              {count} {count === 1 ? "Creative" : "Creatives"}
                            </span>
                          </div>
                          <h2 className="mt-4 text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                            {client}
                          </h2>
                          {proj && (
                            <p className="mt-1 text-xs text-zinc-400">
                              {proj.industry} • {proj.category}
                            </p>
                          )}
                        </div>
                        <div className="flex items-center justify-between text-xs font-semibold text-amber-400 pt-3 border-t border-white/10">
                          <span>Open Client Creatives</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              (() => {
                const activeProject = getClientProject(selectedClient);
                const allClientAssets = getClientAssets(selectedClient);
                const visibleClientAssets =
                  clientDetailCategory === "All"
                    ? allClientAssets
                    : allClientAssets.filter((a) => a.category === clientDetailCategory);

                return (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedClient(null)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-400 hover:text-amber-400 transition-colors mb-6"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to All Clients</span>
                    </button>

                    <div className="p-6 sm:p-8 rounded-2xl bg-[#141418] border border-white/10 mb-8">
                      <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                          <FolderOpen className="w-4 h-4" />
                          <span>Client Creatives Workspace</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                          {selectedClient}
                        </h1>
                        {activeProject && (
                          <>
                            <p className="mt-1 text-xs text-zinc-400">
                              {activeProject.industry} • {activeProject.category}
                            </p>
                            <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                              {activeProject.summary}
                            </p>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {["All", "Festival Graphics", "Social Media Posts", "Banners & Posters", "Other Media"].map(
                        (cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setClientDetailCategory(cat)}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                              clientDetailCategory === cat
                                ? "bg-amber-500 text-black"
                                : "bg-[#141418] border border-white/10 text-zinc-300 hover:border-amber-500/40"
                            }`}
                          >
                            {cat}
                          </button>
                        )
                      )}
                    </div>

                    {visibleClientAssets.length === 0 ? (
                      <div className="text-center py-16 rounded-2xl bg-[#141418] border border-white/10">
                        <ImageOff className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
                        <p className="text-white font-semibold">
                          No creatives available for {selectedClient} yet
                        </p>
                        <p className="text-sm text-zinc-400 mt-1">
                          Festival posts, campaign graphics, and brand creatives for this client
                          will appear here once published.
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {visibleClientAssets.map((a) => (
                          <div
                            key={a.id}
                            className="rounded-2xl overflow-hidden bg-[#141418] border border-white/10 hover:border-amber-500/40 transition-all flex flex-col"
                          >
                            <div className="aspect-square w-full overflow-hidden bg-[#0B0B0D] relative group">
                              <img
                                src={a.image}
                                alt={a.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm text-[11px] font-bold text-amber-400 border border-amber-500/30">
                                {a.format}
                              </span>
                            </div>
                            <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                              <div>
                                <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                                  {a.category}
                                </p>
                                <h3 className="mt-1 text-base font-bold text-white">{a.title}</h3>
                              </div>
                              <div className="grid grid-cols-2 gap-2.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLightbox({
                                      title: a.title,
                                      category: `${selectedClient} • ${a.category}`,
                                      image: a.image,
                                      asset: a,
                                    })
                                  }
                                  className="px-3 py-2.5 rounded-xl bg-[#1C1C22] hover:bg-zinc-800 border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                                  <span>Preview</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => triggerDownload(a)}
                                  className="px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-yellow-400 text-black text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Download</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                );
              })()
            )}
          </div>
        )}

        {/* ==================== OUR WORK ==================== */}
        {activePage === "work" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                Portfolio &amp; Clients
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Our Work
              </h1>
              <p className="mt-3 text-zinc-400 text-base">
                Explore how Branding Bee partners with leading automotive, banking, finance,
                hospitality, insurance, and tech brands across Nepal.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {["All", "Digital Marketing", "Graphic Design", "Web Development", "SEO & AEO", "Video Editing"].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWorkFilter(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      workFilter === cat
                        ? "bg-amber-500 text-black"
                        : "bg-[#141418] border border-white/10 text-zinc-300 hover:border-amber-500/40"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedProject(p)}
                  className="text-left group rounded-2xl overflow-hidden bg-[#141418] border border-white/10 hover:border-amber-500/40 transition-all flex flex-col"
                >
                  <div className="h-48 w-full overflow-hidden bg-[#1C1C22]">
                    <img
                      src={p.image}
                      alt={p.client}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-amber-400">{p.category}</span>
                      <span className="text-[11px] text-zinc-500">{p.industry}</span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-bold text-white group-hover:text-amber-400 transition-colors">
                      {p.client}
                    </h3>
                    <p className="mt-2 text-sm text-zinc-400">{p.summary}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== GALLERY ==================== */}
        {activePage === "gallery" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                Creative Designs Showcase
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Gallery
              </h1>
              <p className="mt-3 text-zinc-400 text-base">
                A curated look at our social media creatives, brand identities, campaign posters,
                and visual direction. Click any piece to inspect full screen.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {["All Designs", "Social Media Creatives", "Brand Identity", "Campaign Posters", "Ad Visuals"].map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setGalleryFilter(cat)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                      galleryFilter === cat
                        ? "bg-amber-500 text-black"
                        : "bg-[#141418] border border-white/10 text-zinc-300 hover:border-amber-500/40"
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredGallery.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setLightbox({ title: g.title, category: g.category, image: g.image })}
                  className="group relative rounded-2xl overflow-hidden bg-[#141418] border border-white/10 hover:border-amber-500/50 text-left"
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#0B0B0D]">
                    <img
                      src={g.image}
                      alt={g.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                        {g.category}
                      </p>
                      <h3 className="text-sm font-bold text-white mt-0.5">{g.title}</h3>
                    </div>
                    <span className="w-8 h-8 rounded-lg bg-white/5 group-hover:bg-amber-500 group-hover:text-black text-zinc-300 flex items-center justify-center shrink-0 transition-colors">
                      <Maximize2 className="w-4 h-4" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ==================== CONTENT ASSETS ==================== */}
        {activePage === "assets" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="max-w-2xl mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                Free Media &amp; Festival Graphics
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Content Assets
              </h1>
              <p className="mt-3 text-zinc-400 text-base">
                Browse and download Branding Bee&apos;s festival graphics posts, social media
                creatives, and brand media assets directly to your device.
              </p>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div className="flex flex-wrap gap-2">
                {["All", "Festival Graphics", "Social Media Posts", "Banners & Posters", "Other Media"].map(
                  (cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAssetFilter(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                        assetFilter === cat
                          ? "bg-amber-500 text-black"
                          : "bg-[#141418] border border-white/10 text-zinc-300 hover:border-amber-500/40"
                      }`}
                    >
                      {cat}
                    </button>
                  )
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <select
                  value={clientFilter}
                  onChange={(e) => setClientFilter(e.target.value)}
                  aria-label="Filter by client"
                  className="px-3.5 py-2.5 rounded-xl bg-[#141418] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-500"
                >
                  {clientOptions.map((client) => (
                    <option key={client} value={client}>
                      {client}
                    </option>
                  ))}
                </select>
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={assetSearch}
                    onChange={(e) => setAssetSearch(e.target.value)}
                    placeholder="Search Dashain, Tihar, Holi..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#141418] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {filteredAssets.length === 0 ? (
              <div className="text-center py-16 rounded-2xl bg-[#141418] border border-white/10">
                <ImageOff className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
                <p className="text-white font-semibold">No matching assets found</p>
                <p className="text-sm text-zinc-400 mt-1">
                  Try another keyword or clear your category filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAssets.map((a) => (
                  <div
                    key={a.id}
                    className="rounded-2xl overflow-hidden bg-[#141418] border border-white/10 hover:border-amber-500/40 transition-all flex flex-col"
                  >
                    <div className="aspect-square w-full overflow-hidden bg-[#0B0B0D] relative group">
                      <img
                        src={a.image}
                        alt={a.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-sm text-[11px] font-bold text-amber-400 border border-amber-500/30">
                        {a.format}
                      </span>
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <p className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider">
                          {a.category}
                        </p>
                        <h3 className="mt-1 text-base font-bold text-white">{a.title}</h3>
                        {a.clientName && (
                          <p className="mt-1 text-xs text-zinc-400">Client: {a.clientName}</p>
                        )}
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            setLightbox({
                              title: a.title,
                              category: a.category,
                              image: a.image,
                              asset: a,
                            })
                          }
                          className="px-3 py-2.5 rounded-xl bg-[#1C1C22] hover:bg-zinc-800 border border-white/10 text-xs font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-amber-400" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerDownload(a)}
                          className="px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-yellow-400 text-black text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== CONTACT US ==================== */}
        {activePage === "contact" && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400 mb-2">
                Get In Touch
              </p>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                Contact Us
              </h1>
              <p className="mt-3 text-zinc-400 text-base">
                Have a campaign, website, or 360° marketing goal in mind? Send us a message or
                visit our office in Maitighar, Kathmandu.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 p-6 sm:p-8 rounded-2xl bg-[#141418] border border-white/10">
                <h2 className="text-xl font-bold text-white mb-6">Send Us a Message</h2>
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                        placeholder="you@company.com"
                        className="w-full px-4 py-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={contactForm.phone}
                        onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                        placeholder="+977 98XXXXXXXX"
                        className="w-full px-4 py-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                        Company / Brand Name
                      </label>
                      <input
                        type="text"
                        value={contactForm.company}
                        onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })}
                        placeholder="Your brand name"
                        className="w-full px-4 py-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Service Needed *
                    </label>
                    <select
                      value={contactForm.service}
                      onChange={(e) => setContactForm({ ...contactForm, service: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="Full 360° Marketing Package">Full 360° Marketing Package</option>
                      <option value="Digital Marketing & Paid Ads">Digital Marketing &amp; Paid Ads</option>
                      <option value="Website Design & Development">Website Design &amp; Development</option>
                      <option value="SEO & AEO">SEO &amp; AEO</option>
                      <option value="Graphic Design & Branding">Graphic Design &amp; Branding</option>
                      <option value="Video Editing & Motion Graphics">Video Editing &amp; Motion Graphics</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                      Project Details *
                    </label>
                    <textarea
                      rows={4}
                      required
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Tell us about your goals, timeline, and what you'd like to achieve..."
                      className="w-full px-4 py-3 rounded-xl bg-[#0B0B0D] border border-white/15 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-yellow-400 text-black font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <span>Send Inquiry</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="p-6 sm:p-8 rounded-2xl bg-[#141418] border border-white/10 space-y-5">
                  <h2 className="text-xl font-bold text-white">Direct Contact</h2>
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                      <MapPin className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                        Office Address
                      </p>
                      <p className="text-sm text-white font-medium mt-0.5">
                        Maitighar, Kathmandu (Near BabarMahal Revisited), Nepal
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                      <Mail className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                        Email
                      </p>
                      <a
                        href="mailto:business@brandingbee.org"
                        className="text-sm text-amber-400 hover:underline font-medium mt-0.5 block"
                      >
                        business@brandingbee.org
                      </a>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <span className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0">
                      <MessageCircle className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-xs uppercase tracking-wider text-zinc-400 font-semibold">
                        WhatsApp &amp; Socials
                      </p>
                      <div className="flex flex-wrap gap-2 mt-3">
                        {SOCIALS.map((s) => (
                          <a
                            key={s.name}
                            href={s.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0B0D] border border-white/10 hover:border-amber-500/50 text-xs font-medium text-zinc-300 hover:text-amber-400 transition-colors"
                          >
                            <SocialIcon name={s.key} />
                            <span>{s.name}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl overflow-hidden border border-white/10 bg-[#141418]">
                  <iframe
                    title="Branding Bee Office Location — Maitighar, Kathmandu"
                    src="https://maps.google.com/maps?q=Babar+Mahal+Revisited+Maitighar+Kathmandu&t=&z=16&ie=UTF8&iwloc=&output=embed"
                    className="w-full h-60 border-0 grayscale contrast-125 opacity-90"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <div className="px-4 py-3 flex items-center justify-between text-xs text-zinc-400 border-t border-white/10">
                    <span>Maitighar, Near BabarMahal Revisited</span>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=Babar+Mahal+Revisited+Maitighar+Kathmandu"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-400 hover:underline font-semibold inline-flex items-center gap-1"
                    >
                      Open Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#141418] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-transparent flex items-center justify-center overflow-hidden shrink-0 ring-1 ring-amber-500/40">
                  <img
                    src="/images/Logo%20Branding%20Bee.png"
                    alt="Branding Bee logo"
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="font-bold text-white text-base">
                  branding<span className="text-amber-400">bee</span>
                </span>
              </div>
              <p className="mt-3 text-sm text-zinc-400 leading-relaxed">
                360° digital marketing, SEO/AEO, website development, graphic design, and video
                editing agency in Kathmandu.
              </p>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
                Explore
              </h3>
              <ul className="space-y-2 text-sm text-zinc-400">
                {navItems.map((item) => (
                  <li key={item.key}>
                    <button
                      type="button"
                      onClick={() => { if (item.key === "clients") setSelectedClient(null); navigate(item.key); }}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
                Visit Us
              </h3>
              <p className="text-sm text-zinc-400">
                Maitighar, Kathmandu
                <br />
                Near BabarMahal Revisited
              </p>
              <a
                href="mailto:business@brandingbee.org"
                className="block mt-2 text-sm text-amber-400 hover:underline"
              >
                business@brandingbee.org
              </a>
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
                Follow Us
              </h3>
              <div className="flex flex-wrap gap-2">
                {SOCIALS.map((s) => (
                  <a
                    key={s.name}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0B0B0D] border border-white/10 hover:border-amber-500/50 text-xs font-medium text-zinc-300 hover:text-amber-400 transition-colors"
                  >
                    <SocialIcon name={s.key} />
                    <span>{s.name}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
            <span>© 2026 Branding Bee Pvt. Ltd. All rights reserved.</span>
            <span>React + TypeScript + Vite • Kathmandu, Nepal</span>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <a
        href="https://wa.me/9779802316243"
        target="_blank"
        rel="noopener noreferrer"
        title="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-30 w-12 h-12 rounded-full bg-amber-500 hover:bg-yellow-400 text-black shadow-lg shadow-amber-500/30 flex items-center justify-center transition-transform hover:scale-105"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Project Modal */}
      {selectedProject && (
        <div
          onClick={() => setSelectedProject(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#141418] border border-white/15 rounded-2xl max-w-xl w-full overflow-hidden shadow-2xl"
          >
            <div className="relative h-56 bg-[#0B0B0D]">
              <img
                src={selectedProject.image}
                alt={selectedProject.client}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/70 text-white hover:bg-amber-500 hover:text-black flex items-center justify-center transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-400">
                {selectedProject.category}
              </span>
              <h3 className="mt-2 text-2xl font-extrabold text-white">{selectedProject.client}</h3>
              <p className="text-xs text-zinc-400 mt-0.5">{selectedProject.industry}</p>
              <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
                {selectedProject.summary}
              </p>
              <div className="mt-5 pt-4 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">
                  Deliverables
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedProject.deliverables.map((d) => (
                    <span
                      key={d}
                      className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-zinc-200"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => openClientPage(selectedProject.client)}
                  className="mt-5 w-full px-4 py-3 rounded-xl bg-amber-500 hover:bg-yellow-400 text-black font-bold text-sm transition-colors inline-flex items-center justify-center gap-2"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>View {selectedProject.client} Creatives</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-4xl w-full flex flex-col items-center"
          >
            <div className="w-full flex items-center justify-between mb-3 px-1">
              <div>
                <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
                  {lightbox.category}
                </span>
                <h3 className="text-lg font-bold text-white">{lightbox.title}</h3>
              </div>
              <div className="flex items-center gap-2">
                {lightbox.asset && (
                  <button
                    type="button"
                    onClick={() => triggerDownload(lightbox.asset!)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-500 hover:bg-yellow-400 text-black font-bold text-xs transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Download</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
                  aria-label="Close preview"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="relative w-full bg-[#141418] rounded-2xl overflow-hidden border border-white/15 flex items-center justify-center max-h-[75vh]">
              <img
                src={lightbox.image}
                alt={lightbox.title}
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-amber-500 text-black font-semibold text-sm shadow-xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
