"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { FaFacebookF, FaInstagram, FaYoutube, FaTiktok } from "react-icons/fa";
import { useEffect, useRef, useState } from "react";
import {
  schoolConfig as defaultSchoolConfig,
  type SchoolConfig,
} from "../../../config/school";

import AdmissionForm from "../../../admission-form";
import SchoolSocialLinks from "../SchoolSocialLinks";
import SchoolMapSection from "../SchoolMapSection";
import Hero from "./hooks/Hero";

import {
  safeHttpsUrl,
  getCampusMapLink,
  getValidFoundingYear,
} from "./mapLinks";
import { resolveBrandColor, readableTextOn } from "./brandColors";

type Language = "en" | "ne";

// Fields read from /api/public/school-branding (same contract as the other designs).
type SchoolBranding = {
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
  mapEmbedUrl?: string | null;
};

type PublicNotice = {
  id: string;
  title: { en: string; ne: string };
  description: { en: string; ne: string };
  category: { en: string; ne: string };
  image: string | null;
  attachmentUrl: string | null;
  attachmentName: string | null;
  date: string;
};

type PublicEvent = {
  id: string;
  title: { en: string; ne: string };
  description: { en: string; ne: string };
  location: string;
  image: string;
  startDate: string;
  endDate: string | null;
};

type PublicFaculty = {
  id: string;
  name: { en: string; ne: string };
  position: { en: string; ne: string };
  qualification: string;
  biography: string;
  photo: string;
};

type PublicGalleryItem = {
  id: string;
  title: { en: string; ne: string };
  description: string;
  imageUrl: string;
  category: string;
};

type PublicStatistic = {
  id: string;
  label: { en: string; ne: string };
  value: number;
  suffix: string;
  icon: string;
};

type PublicStory = {
  id: string;
  title: { en: string; ne: string };
  description: { en: string; ne: string };
  videoUrl: string;
  thumbnail: string;
  category: string;
};

// UI labels only. School-specific copy always comes from schoolConfig or the APIs.
const content = {
  en: {
    announcement: "Admissions are open for the new academic session.",
    home: "Home",
    about: "About",
    academics: "Academics",
    whyUs: "Why Choose Us",
    campus: "Campus",
    faculty: "Faculty",
    gallery: "Gallery",
    stories: "Stories",
    notices: "News",
    events: "Events",
    admissions: "Admissions",
    portalLogin: "Portal Login",
    primaryCta: "Explore Academics",
    secondaryCta: "Apply for Admission",
    learnMore: "Learn more",
    discover: "Explore",
    welcome: "Welcome",
    quickLinks: "Quick links",
    contact: "Contact",
    address: "Address",
    phone: "Phone",
    email: "Email",
    followUs: "Follow us",
    copyright: "All rights reserved.",
    viewAll: "View all",
    emptyFaculty: "Faculty information will be available soon.",
    emptyGallery: "Gallery images will be available soon.",
    emptyNotices: "No published news yet. Please check back soon.",
    emptyEvents: "No upcoming events are listed yet.",
    emptyStories: "Student stories will appear here soon.",
    viewPdf: "View PDF attachment",
    watch: "Watch",
    concludes: "Concludes",
    venue: "Venue",
    viewImage: "View full image",
    closeViewer: "Close image viewer",
    imageViewer: "Image viewer",
    menuOpen: "Open navigation",
    menuClose: "Close navigation",
    switchTo: "Switch language",
  },
  ne: {
    announcement: "नयाँ शैक्षिक सत्रका लागि भर्ना खुला छ।",
    home: "गृहपृष्ठ",
    about: "परिचय",
    academics: "शैक्षिक कार्यक्रम",
    whyUs: "हामीलाई किन रोज्ने",
    campus: "क्याम्पस",
    faculty: "शिक्षकहरू",
    gallery: "ग्यालरी",
    stories: "कथाहरू",
    notices: "समाचार",
    events: "कार्यक्रमहरू",
    admissions: "भर्ना",
    portalLogin: "पोर्टल लगइन",
    primaryCta: "शैक्षिक कार्यक्रम हेर्नुहोस्",
    secondaryCta: "भर्नाका लागि आवेदन दिनुहोस्",
    learnMore: "थप जानकारी",
    discover: "अन्वेषण गर्नुहोस्",
    welcome: "स्वागत छ",
    quickLinks: "छिटो लिङ्कहरू",
    contact: "सम्पर्क",
    address: "ठेगाना",
    phone: "फोन",
    email: "इमेल",
    followUs: "हामीलाई पछ्याउनुहोस्",
    copyright: "सर्वाधिकार सुरक्षित।",
    viewAll: "सबै हेर्नुहोस्",
    emptyFaculty: "शिक्षकहरूको विवरण चाँडै उपलब्ध हुनेछ।",
    emptyGallery: "ग्यालरीका तस्बिरहरू चाँडै उपलब्ध हुनेछन्।",
    emptyNotices: "हाल कुनै समाचार प्रकाशित छैन। कृपया पछि फेरि हेर्नुहोस्।",
    emptyEvents: "हाल कुनै कार्यक्रम सूचीबद्ध छैन।",
    emptyStories: "विद्यार्थी कथाहरू चाँडै यहाँ देखिनेछन्।",
    viewPdf: "PDF संलग्नक हेर्नुहोस्",
    watch: "हेर्नुहोस्",
    concludes: "समाप्ति",
    venue: "स्थान",
    viewImage: "पूरा तस्बिर हेर्नुहोस्",
    closeViewer: "तस्बिर दर्शक बन्द गर्नुहोस्",
    imageViewer: "तस्बिर दर्शक",
    menuOpen: "नेभिगेसन खोल्नुहोस्",
    menuClose: "नेभिगेसन बन्द गर्नुहोस्",
    switchTo: "भाषा परिवर्तन गर्नुहोस्",
  },
};

// Neutral surfaces for this design. Brand colours come from schoolConfig.branding.
const WHITE_SURFACE = "#FFFFFF";
const LIGHT_GREY_SURFACE = "#F4F6F9";
const DEFAULT_PRIMARY = "#0B2545";
const DEFAULT_ACCENT = "#2563EB";

type LightboxImage = { src: string; alt: string };
type LightboxState = { images: LightboxImage[]; index: number };

// Reads a valid founding year from either response shape. Used only when present.
function readFoundingYear(config: unknown, branding: unknown): number | null {
  return (
    getValidFoundingYear((config as Record<string, unknown>)?.foundedYear) ??
    getValidFoundingYear((branding as Record<string, unknown>)?.foundedYear)
  );
}

// Formats a date safely. Returns null for missing or invalid input.
function formatDateSafe(
  value: string | null | undefined,
  locale: string,
  options: Intl.DateTimeFormatOptions
): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(locale, options);
}

// Builds a YouTube thumbnail from a watch, youtu.be, or embed link. "" when unreadable.
function getYouTubeThumbnail(url: string): string {
  try {
    const parsedUrl = new URL(url);
    let videoId = parsedUrl.searchParams.get("v");
    if (parsedUrl.hostname.includes("youtu.be")) {
      videoId = parsedUrl.pathname.slice(1);
    }
    if (!videoId && parsedUrl.pathname.includes("/embed/")) {
      videoId = parsedUrl.pathname.split("/embed/")[1];
    }
    return videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : "";
  } catch {
    return "";
  }
}

const dateLocaleFor = (language: Language) =>
  language === "ne" ? "ne-NP" : "en-GB";

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

export default function InternationalSchool() {
  const [language, setLanguage] = useState<Language>("en");
  const [schoolConfig, setSchoolConfig] =
    useState<SchoolConfig>(defaultSchoolConfig);
  const [branding, setBranding] = useState<SchoolBranding>({});
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const [notices, setNotices] = useState<PublicNotice[]>([]);
  const [events, setEvents] = useState<PublicEvent[]>([]);
  const [faculty, setFaculty] = useState<PublicFaculty[]>([]);
  const [gallery, setGallery] = useState<PublicGalleryItem[]>([]);
  const [statistics, setStatistics] = useState<PublicStatistic[]>([]);
  const [stories, setStories] = useState<PublicStory[]>([]);

  // One shared lightbox. It holds a group of images and the open position within it,
  // so Left and Right arrows can move through the group.
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const lightboxTriggerRef = useRef<HTMLElement | null>(null);
  const lightboxCloseRef = useRef<HTMLButtonElement | null>(null);
  const lightboxDialogRef = useRef<HTMLDivElement | null>(null);
  const lightboxOpen = lightbox !== null;

  useEffect(() => {
    async function loadSchoolConfig() {
      try {
        const response = await fetch("/api/public/school", { cache: "no-store" });
        if (!response.ok) throw new Error("Failed to load school configuration");
        const data: SchoolConfig = await response.json();
        setSchoolConfig(data);
      } catch (error) {
        console.error("Unable to load school configuration:", error);
      }
    }
    loadSchoolConfig();
  }, []);

  useEffect(() => {
    let active = true;
    async function loadBranding() {
      try {
        const response = await fetch("/api/public/school-branding", { cache: "no-store" });
        if (!response.ok) return;
        const data: SchoolBranding = await response.json();
        if (active) setBranding(data);
      } catch (error) {
        console.error("Unable to load school branding:", error);
      }
    }
    loadBranding();
    return () => {
      active = false;
    };
  }, []);

  // Opens the shared lightbox at a position within a group of images.
  function openLightbox(
    images: LightboxImage[],
    index: number,
    trigger: HTMLElement | null
  ) {
    if (images.length === 0 || index < 0 || index >= images.length) return;
    lightboxTriggerRef.current = trigger;
    setLightbox({ images, index });
  }

  // Closes the lightbox and returns focus to the element that opened it.
  function closeLightbox() {
    const trigger = lightboxTriggerRef.current;
    setLightbox(null);
    trigger?.focus();
  }

  // While open: lock background scroll, move focus into the dialog, and handle
  // Escape, Left/Right arrows, and Tab (kept inside the dialog).
  useEffect(() => {
    if (!lightboxOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lightboxCloseRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setLightbox((current) =>
          current && current.index > 0
            ? { ...current, index: current.index - 1 }
            : current
        );
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        setLightbox((current) =>
          current && current.index < current.images.length - 1
            ? { ...current, index: current.index + 1 }
            : current
        );
      } else if (event.key === "Tab") {
        const dialog = lightboxDialogRef.current;
        const focusable: HTMLButtonElement[] = dialog
          ? Array.from(dialog.querySelectorAll<HTMLButtonElement>("button:not([disabled])"))
          : [];
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const activeIsInside = focusable.some((button) => button === active);
        if (event.shiftKey && (active === first || !activeIsInside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !activeIsInside)) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
    // Effect runs only when the lightbox opens or closes, so focus is not reset on each arrow press.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightboxOpen]);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 8);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    async function loadNotices() {
      try {
        const response = await fetch("/api/public/notices");
        if (!response.ok) throw new Error("Failed to load notices");
        const data: PublicNotice[] = await response.json();
        setNotices(data);
      } catch (error) {
        console.error("Unable to load public notices:", error);
      }
    }
    loadNotices();
  }, []);

  useEffect(() => {
    async function loadEvents() {
      try {
        const response = await fetch("/api/public/events");
        if (!response.ok) throw new Error("Failed to load events");
        const data: PublicEvent[] = await response.json();
        setEvents(data);
      } catch (error) {
        console.error("Unable to load public events:", error);
      }
    }
    loadEvents();
  }, []);

  useEffect(() => {
    async function loadFaculty() {
      try {
        const response = await fetch("/api/public/faculty");
        if (!response.ok) throw new Error("Failed to load faculty");
        const data: PublicFaculty[] = await response.json();
        setFaculty(data);
      } catch (error) {
        console.error("Unable to load public faculty:", error);
      }
    }
    loadFaculty();
  }, []);

  useEffect(() => {
    async function fetchGallery() {
      try {
        const response = await fetch("/api/public/gallery");
        if (!response.ok) throw new Error("Failed to fetch gallery");
        const data: PublicGalleryItem[] = await response.json();
        setGallery(data);
      } catch (error) {
        console.error("Gallery fetch error:", error);
      }
    }
    fetchGallery();
  }, []);

  useEffect(() => {
    async function fetchStatistics() {
      try {
        const response = await fetch("/api/public/statistics");
        if (!response.ok) throw new Error("Failed to fetch statistics");
        const data: PublicStatistic[] = await response.json();
        setStatistics(data);
      } catch (error) {
        console.error("Statistics loading error:", error);
      }
    }
    fetchStatistics();
  }, []);

  useEffect(() => {
    async function fetchStories() {
      try {
        const response = await fetch("/api/public/stories");
        if (!response.ok) throw new Error("Failed to fetch stories");
        const data: PublicStory[] = await response.json();
        setStories(data);
      } catch (error) {
        console.error("Stories loading error:", error);
      }
    }
    fetchStories();
  }, []);

  const t = content[language];

  // SCHOOL IDENTITY (all from configuration)
  const schoolName = schoolConfig.name[language];
  const schoolLogo = schoolConfig.logo.src;
  const schoolLogoAlt = schoolConfig.logo.alt[language];
  const tagline = schoolConfig.tagline[language];
  const description = schoolConfig.description[language];
  const address = schoolConfig.contact.address[language];

  // SECTION COPY (configuration first, so nothing school-specific is hardcoded)
  const heroEyebrow = schoolConfig.hero.eyebrow[language];
  const heroTitle = schoolConfig.hero.title[language];
  const heroDescription = schoolConfig.hero.description[language];
  const heroImage = schoolConfig.hero.image || schoolConfig.about.image || schoolConfig.campusLife.image;

  const aboutEyebrow = schoolConfig.about.eyebrow[language];
  const aboutTitle = schoolConfig.about.title[language];
  const aboutDescription = schoolConfig.about.description[language];
  const aboutDescription2 = schoolConfig.about.description2[language];
  const aboutImage = schoolConfig.about.image;

  const academicsEyebrow = schoolConfig.academics.eyebrow[language];
  const academicsTitle = schoolConfig.academics.title[language];
  const academicsDescription = schoolConfig.academics.description[language];

  const campusEyebrow = schoolConfig.campusLife.eyebrow[language];
  const campusTitle = schoolConfig.campusLife.title[language];
  const campusDescription = schoolConfig.campusLife.description[language];
  const campusImage = schoolConfig.campusLife.image;

  const whyEyebrow = t.whyUs;
  const whyTitle = schoolConfig.valuesSection.title[language];
  const schoolValues = schoolConfig.valuesSection.values;

  const noticesEyebrow = schoolConfig.noticesSection.eyebrow[language];
  const noticesTitle = schoolConfig.noticesSection.title[language];
  const noticesDescription = schoolConfig.noticesSection.description[language];

  const galleryEyebrow = schoolConfig.gallerySection.eyebrow[language];
  const galleryTitle = schoolConfig.gallerySection.title[language];
  const galleryDescription = schoolConfig.gallerySection.description[language];

  const facultyEyebrow = schoolConfig.facultySection.eyebrow[language];
  const facultyTitle = schoolConfig.facultySection.title[language];
  const facultyDescription = schoolConfig.facultySection.description[language];

  const storiesEyebrow = schoolConfig.storiesSection.eyebrow[language];
  const storiesTitle = schoolConfig.storiesSection.title[language];
  const storiesDescription = schoolConfig.storiesSection.description[language];

  const eventsEyebrow = schoolConfig.eventsSection.eyebrow[language];
  const eventsTitle = schoolConfig.eventsSection.title[language];
  const eventsDescription = schoolConfig.eventsSection.description[language];

  const admissionsEyebrow = schoolConfig.admissionsSection.eyebrow[language];
  const admissionsTitle = schoolConfig.admissionsSection.title[language];
  const admissionsDescription = schoolConfig.admissionsSection.description[language];
  const admissionsFormTitle = schoolConfig.admissionsSection.formTitle[language];
  const admissionsFormDescription = schoolConfig.admissionsSection.formDescription[language];

  // BRAND COLOURS: validated configured values, with neutral fallbacks.
  // Text colours are chosen for contrast; the palette itself is never altered.
  const primaryColor = resolveBrandColor(schoolConfig.branding.primary, DEFAULT_PRIMARY);
  const accentColor = resolveBrandColor(schoolConfig.branding.accent, DEFAULT_ACCENT);
  const accentTextOnPrimary = readableTextOn(primaryColor, accentColor);
  const accentTextOnWhite = readableTextOn(WHITE_SURFACE, accentColor);
  const accentTextOnGrey = readableTextOn(LIGHT_GREY_SURFACE, accentColor);

  // OPTIONAL FOUNDING YEAR: shown only when a valid configured value exists.
  const foundingYear = readFoundingYear(schoolConfig, branding);

  // MAP LINK: derived only from mapEmbedUrl. Hidden when no location is readable.
  const campusMapLink = getCampusMapLink(branding.mapEmbedUrl);

  // SOCIAL LINKS: validated https URLs from the branding endpoint only.
  const socialCandidates = [
    { label: "Facebook", href: safeHttpsUrl(branding.facebookUrl), icon: <FaFacebookF className="h-4 w-4" aria-hidden="true" /> },
    { label: "Instagram", href: safeHttpsUrl(branding.instagramUrl), icon: <FaInstagram className="h-4 w-4" aria-hidden="true" /> },
    { label: "YouTube", href: safeHttpsUrl(branding.youtubeUrl), icon: <FaYoutube className="h-4 w-4" aria-hidden="true" /> },
    { label: "TikTok", href: safeHttpsUrl(branding.tiktokUrl), icon: <FaTiktok className="h-4 w-4" aria-hidden="true" /> },
  ];
  const socialLinks = socialCandidates.flatMap((item) =>
    item.href ? [{ ...item, href: item.href }] : []
  );

  const navItems = [
    { label: t.home, href: "#home", show: true },
    { label: t.about, href: "#about", show: schoolConfig.navigation.about },
    { label: t.academics, href: "#academics", show: schoolConfig.navigation.academics },
    { label: t.campus, href: "#campus", show: schoolConfig.navigation.campusLife },
    { label: t.faculty, href: "#faculty", show: true },
    { label: t.gallery, href: "#gallery", show: true },
    { label: t.stories, href: "#stories", show: true },
    { label: t.notices, href: "#notices", show: schoolConfig.navigation.notices },
    { label: t.events, href: "#events", show: true },
  ].filter((item) => item.show);

  // Image groups for the shared lightbox. Each trigger passes its group and its index.
  const galleryLightboxImages: LightboxImage[] = gallery.map((item) => ({
    src: item.imageUrl,
    alt: item.title[language] || item.title.en || t.viewImage,
  }));
  const facultyWithPhoto = faculty.filter((member) => member.photo);
  const facultyLightboxImages: LightboxImage[] = facultyWithPhoto.map((member) => ({
    src: member.photo,
    alt: member.name[language],
  }));
  const noticesWithImage = notices.filter((notice) => notice.image);
  const noticeLightboxImages: LightboxImage[] = noticesWithImage.map((notice) => ({
    src: notice.image as string,
    alt: notice.title[language] || t.viewImage,
  }));
  const eventsWithImage = events.filter((event) => event.image);
  const eventLightboxImages: LightboxImage[] = eventsWithImage.map((event) => ({
    src: event.image,
    alt: event.title[language] || t.viewImage,
  }));

  // NAVIGATION GROUPS: every item links to a section that exists on this homepage.
  const navGroups = [
    {
      key: "about",
      label: language === "en" ? "About Us" : "हाम्रो बारेमा",
      items: [
        { label: language === "en" ? "Our school" : "हाम्रो विद्यालय", href: "#about" },
        { label: language === "en" ? "Why choose us" : "हामीलाई किन रोज्ने", href: "#why-choose" },
        { label: language === "en" ? "Contact" : "सम्पर्क", href: "#footer" },
      ],
    },
    {
      key: "learning",
      label: language === "en" ? "Learning" : "सिकाइ",
      items: [
        { label: language === "en" ? "Academic approach" : "शैक्षिक दृष्टिकोण", href: "#academics" },
        { label: language === "en" ? "Our faculty" : "हाम्रा शिक्षकहरू", href: "#faculty" },
      ],
    },
    {
      key: "admissions",
      label: language === "en" ? "Admissions" : "भर्ना",
      items: [
        { label: language === "en" ? "How to apply" : "आवेदन कसरी दिने", href: "#admissions" },
        { label: language === "en" ? "Contact admissions" : "भर्ना सम्पर्क", href: "#footer" },
      ],
    },
    {
      key: "beyond",
      label: language === "en" ? "Beyond the Classroom" : "कक्षाकोठा बाहिर",
      items: [
        { label: language === "en" ? "Events" : "कार्यक्रमहरू", href: "#events" },
        { label: language === "en" ? "Gallery" : "ग्यालरी", href: "#gallery" },
      ],
    },
    {
      key: "community",
      label: language === "en" ? "Community" : "समुदाय",
      items: [
        { label: language === "en" ? "Stories" : "कथाहरू", href: "#stories" },
        { label: language === "en" ? "News & notices" : "समाचार र सूचना", href: "#notices" },
      ],
    },
    {
      key: "campus",
      label: language === "en" ? "School Life & Campus" : "विद्यालय जीवन र क्याम्पस",
      items: [
        { label: language === "en" ? "Campus" : "क्याम्पस", href: "#campus" },
        { label: language === "en" ? "Gallery" : "ग्यालरी", href: "#gallery" },
      ],
    },
  ];

  const [openMenu, setOpenMenu] = useState<string | null>(null);

  // Closes an open dropdown with Escape.
  useEffect(() => {
    if (!openMenu) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenMenu(null);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [openMenu]);

  // HERO SLIDESHOW: configured photography and copy. Slides without a photo keep brand colour.
  const heroSlides = [
    { image: heroImage || null, title: heroTitle, body: heroDescription },
    { image: aboutImage || null, title: academicsTitle, body: academicsDescription },
    { image: campusImage || null, title: campusTitle, body: campusDescription },
    { image: galleryLightboxImages[0]?.src ?? null, title: aboutTitle, body: aboutDescription },
  ];

  // Header tone: light text over the photograph until the page is scrolled or the menu opens.
  const headerSolid = scrolled || menuOpen;
  const headerText = headerSolid ? "text-[var(--school-primary)]" : "text-white";
  const headerMuted = headerSolid ? "text-[#475569]" : "text-white/80";

  return (
    <main
      className="min-h-screen bg-white text-[#0F172A] antialiased"
      style={
        {
          "--school-primary": primaryColor,
          "--school-accent": accentColor,
          "--school-text-on-primary": accentTextOnPrimary,
          "--school-text-on-white": accentTextOnWhite,
          "--school-text-on-grey": accentTextOnGrey,
        } as import("react").CSSProperties
      }
    >
      <style>{`
        @keyframes eduRise { from { opacity: 0; transform: translate3d(0, 24px, 0); } to { opacity: 1; transform: none; } }
        @keyframes eduSettle { from { transform: scale(1.08); } to { transform: scale(1); } }
        .edu-rise { animation: eduRise 900ms cubic-bezier(.2,.7,.2,1) both; }
        .edu-settle { animation: eduSettle 2400ms cubic-bezier(.2,.7,.2,1) both; }
        @keyframes eduDraw { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }
        .edu-draw { animation: eduDraw 1800ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .edu-rise, .edu-settle, .edu-draw { animation: none; }
        }
      `}</style>
      {/* HEADER */}
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          headerSolid
            ? "bg-white/97 shadow-[0_1px_0_rgba(15,23,42,0.08)] backdrop-blur-xl"
            : "bg-gradient-to-b from-[var(--school-primary)]/60 to-transparent"
        }`}
      >
        {/* UTILITY STRIP (desktop) */}
        <div className={`hidden border-b lg:block ${headerSolid ? "border-[#E2E8F0] bg-[var(--school-primary)] text-white" : "border-white/15 text-white"}`}>
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-8 py-2">
            <p className="text-[11px] font-medium tracking-[0.14em] text-white/90">{t.announcement}</p>
            <div className="flex items-center gap-6">
              {campusMapLink && (
                <a href={campusMapLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90 transition hover:text-white">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  {language === "en" ? "Find Our Campus" : "हाम्रो क्याम्पस खोज्नुहोस्"}
                </a>
              )}
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em]">
                <button type="button" onClick={() => setLanguage("en")} className={`transition ${language === "en" ? "text-white" : "text-white/60 hover:text-white"}`} aria-pressed={language === "en"}>EN</button>
                <span aria-hidden="true" className="text-white/30">/</span>
                <button type="button" onClick={() => setLanguage("ne")} className={`transition ${language === "ne" ? "text-white" : "text-white/60 hover:text-white"}`} aria-pressed={language === "ne"}>नेपाली</button>
              </div>
              <a href="/admin/login" className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90 transition hover:text-white">
                {t.portalLogin}
                <Arrow diagonal />
              </a>
            </div>
          </div>
        </div>

        {/* MAIN BAR */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 lg:px-8">
          <a href="#home" className="flex min-w-0 items-center gap-3">
            {schoolLogo ? (
              <Image src={schoolLogo} alt={schoolLogoAlt} width={52} height={52} className="h-11 w-11 shrink-0 object-contain sm:h-12 sm:w-12" />
            ) : (
              <span aria-hidden="true" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg font-bold sm:h-12 sm:w-12 ${headerSolid ? "bg-[var(--school-primary)] text-[var(--school-text-on-primary)]" : "bg-white text-[var(--school-primary)]"}`}>
                {schoolName.charAt(0)}
              </span>
            )}
            <span className="min-w-0">
              <span className={`block truncate text-base font-bold tracking-tight sm:text-lg ${headerText}`}>{schoolName}</span>
              <span className={`mt-0.5 hidden truncate text-[11px] tracking-[0.12em] sm:block ${headerMuted}`}>{tagline}</span>
            </span>
          </a>

          {/* DESKTOP DROPDOWN NAVIGATION */}
          <nav aria-label={language === "en" ? "Main navigation" : "मुख्य नेभिगेसन"} className="hidden items-center gap-1 lg:flex">
            {navGroups.map((group) => (
              <div key={group.key} className="relative" onMouseEnter={() => setOpenMenu(group.key)} onMouseLeave={() => setOpenMenu((current) => (current === group.key ? null : current))}>
                <button
                  type="button"
                  onClick={() => setOpenMenu((current) => (current === group.key ? null : group.key))}
                  aria-expanded={openMenu === group.key}
                  aria-controls={`menu-${group.key}`}
                  className={`flex items-center gap-1.5 whitespace-nowrap px-3 py-2 text-[13px] font-semibold tracking-wide transition hover:opacity-70 ${headerText}`}
                >
                  {group.label}
                  <span aria-hidden="true" className={`text-[10px] transition-transform duration-300 ${openMenu === group.key ? "rotate-180" : ""}`}>▾</span>
                </button>

                {openMenu === group.key && (
                  <ul id={`menu-${group.key}`} className="absolute left-0 top-full mt-1 min-w-[15rem] border border-[#E2E8F0] bg-white py-3 shadow-[0_20px_50px_rgba(15,23,42,0.12)]">
                    {group.items.map((item) => (
                      <li key={item.href + item.label}>
                        <a href={item.href} onClick={() => setOpenMenu(null)} className="block px-6 py-2.5 text-sm font-medium text-[#1E293B] transition hover:bg-[#F4F6F9] hover:text-[var(--school-primary)]">
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {schoolConfig.navigation.admissions && (
              <a href="#admissions" className="hidden items-center gap-2 bg-[var(--school-primary)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[var(--school-accent)] hover:text-[var(--school-primary)] lg:inline-flex">
                {t.admissions}
              </a>
            )}
            <button type="button" onClick={() => setLanguage((current) => (current === "en" ? "ne" : "en"))} className={`rounded-full border px-3 py-2 text-xs font-bold lg:hidden ${headerSolid ? "border-[#CBD5E1] text-[var(--school-primary)]" : "border-white/40 text-white"}`} aria-label={t.switchTo}>
              {language === "en" ? "नेपाली" : "EN"}
            </button>
            <button type="button" onClick={() => setMenuOpen((open) => !open)} className={`flex h-10 w-10 items-center justify-center border lg:hidden ${headerSolid ? "border-[#CBD5E1] text-[var(--school-primary)]" : "border-white/40 text-white"}`} aria-label={menuOpen ? t.menuClose : t.menuOpen} aria-expanded={menuOpen} aria-controls="mobile-navigation">
              <span aria-hidden="true" className="text-lg">{menuOpen ? "×" : "☰"}</span>
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION: accordion groups */}
        {menuOpen && (
          <nav id="mobile-navigation" aria-label={language === "en" ? "Mobile navigation" : "मोबाइल नेभिगेसन"} className="max-h-[calc(100svh-4.5rem)] overflow-y-auto border-t border-[#E2E8F0] bg-white px-5 pb-8 pt-2 shadow-xl lg:hidden">
            {navGroups.map((group) => (
              <div key={group.key} className="border-b border-[#E2E8F0]">
                <button type="button" onClick={() => setOpenMenu((current) => (current === group.key ? null : group.key))} aria-expanded={openMenu === group.key} className="flex w-full items-center justify-between py-4 text-left text-base font-semibold text-[#1E293B]">
                  {group.label}
                  <span aria-hidden="true" className={`text-xs transition-transform duration-300 ${openMenu === group.key ? "rotate-180" : ""}`}>▾</span>
                </button>
                {openMenu === group.key && (
                  <ul className="pb-3 pl-3">
                    {group.items.map((item) => (
                      <li key={item.href + item.label}>
                        <a href={item.href} onClick={() => { setOpenMenu(null); setMenuOpen(false); }} className="block py-2.5 text-sm text-[#334155] hover:text-[var(--school-primary)]">{item.label}</a>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            <div className="mt-6 flex flex-col gap-3">
              {schoolConfig.navigation.admissions && (
                <a href="#admissions" onClick={() => setMenuOpen(false)} className="bg-[var(--school-primary)] px-5 py-3.5 text-center text-sm font-semibold uppercase tracking-[0.14em] text-white">{t.admissions}</a>
              )}
              <a href="/admin/login" onClick={() => setMenuOpen(false)} className="border border-[var(--school-primary)]/25 px-5 py-3.5 text-center text-sm font-semibold text-[var(--school-primary)]">{t.portalLogin}</a>
              {campusMapLink && (
                <a href={campusMapLink} target="_blank" rel="noopener noreferrer" className="text-center text-sm font-semibold text-[var(--school-primary)]">
                  {language === "en" ? "Find Our Campus" : "हाम्रो क्याम्पस खोज्नुहोस्"}
                </a>
              )}
            </div>
          </nav>
        )}
      </header>

      <Hero
        language={language}
        eyebrow={heroEyebrow}
        slides={heroSlides}
        primaryLabel={t.primaryCta}
        primaryHref="#academics"
        secondaryLabel={t.secondaryCta}
        secondaryHref="#admissions"
        socials={socialLinks}
        followLabel={t.followUs}
        schoolName={schoolName}
      />

      {/* ABOUT: overlapping photographic composition */}
      {schoolConfig.navigation.about && (
        <section id="about" aria-labelledby="about-heading" className="relative scroll-mt-0 overflow-hidden bg-[#FBFAF7] py-16 sm:py-20 lg:py-24">
          <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-8">
            {/* Image composition */}
            <div className="relative lg:col-span-6">
              <div className="relative ml-0 aspect-[4/5] w-[88%] overflow-hidden rounded-[2rem] bg-[var(--school-primary)] sm:w-[80%]">
                {aboutImage ? (
                  <Image
                    src={aboutImage}
                    alt=""
                    fill
                    sizes="(max-width: 1024px) 90vw, 45vw"
                    className="object-cover transition-transform duration-[1600ms] ease-out hover:scale-[1.04]"
                  />
                ) : (
                  <div aria-hidden="true" className="flex h-full items-center justify-center text-8xl font-bold text-[var(--school-text-on-primary)]/70">
                    {schoolName.charAt(0)}
                  </div>
                )}
              </div>

              {campusImage && (
                <div className="absolute -bottom-10 right-0 aspect-square w-[46%] overflow-hidden rounded-[1.5rem] border-[10px] border-[#FBFAF7] shadow-[0_30px_60px_rgba(11,37,69,0.18)] sm:-bottom-14 sm:w-[42%]">
                  <Image src={campusImage} alt="" fill sizes="30vw" className="object-cover" />
                </div>
              )}

              {foundingYear && (
                <div aria-hidden="true" className="absolute -left-4 top-10 hidden h-28 w-28 items-center justify-center rounded-full bg-[var(--school-accent)] text-center text-[var(--school-primary)] shadow-xl sm:flex sm:-left-8">
                  <span className="text-[10px] font-bold uppercase leading-tight tracking-[0.18em]">
                    {language === "en" ? "Since" : "स्थापना"}
                    <span className="block text-xl font-bold tracking-tight">{foundingYear}</span>
                  </span>
                </div>
              )}
            </div>

            {/* Editorial text */}
            <div className="relative lg:col-span-5 lg:col-start-8">
              <p className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--school-text-on-white)]">
                <span aria-hidden="true" className="text-[#94A3B8]">01</span>
                <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                {aboutEyebrow}
              </p>

              <h2 id="about-heading" className="mt-7 text-4xl font-bold leading-[1.05] tracking-[-0.03em] text-[var(--school-primary)] sm:text-5xl lg:text-[3.5rem]">
                {aboutTitle}
              </h2>

              <p className="mt-9 border-l-2 border-[var(--school-accent)] pl-6 text-lg leading-8 text-[#1E293B] sm:text-xl sm:leading-9">
                {aboutDescription}
              </p>

              <p className="mt-6 text-base leading-8 text-[#475569]">{aboutDescription2}</p>

              <blockquote className="mt-10 border-l-2 border-[var(--school-accent)] pl-6">
                <p className="text-xl font-semibold leading-snug text-[var(--school-primary)] sm:text-2xl">
                  {language === "en"
                    ? "Education here begins with curiosity and grows through responsibility."
                    : "यहाँको शिक्षा जिज्ञासाबाट सुरु हुन्छ र जिम्मेवारीमार्फत विकसित हुन्छ।"}
                </p>
                <footer className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#64748B]">
                  {language === "en" ? "Illustrative editorial copy" : "उदाहरणात्मक सम्पादकीय सामग्री"}
                </footer>
              </blockquote>

              <div className="mt-8 space-y-5 text-base leading-8 text-[#475569]">
                <p>
                  {language === "en"
                    ? "Every learner arrives with a distinct set of strengths, questions and ambitions. Our teachers begin by listening closely, then design learning that meets each student where they are and carries them further than they expected."
                    : "हरेक विद्यार्थी आफ्नै विशिष्ट क्षमता, प्रश्न र महत्त्वाकाङ्क्षा लिएर आउँछ। हाम्रा शिक्षकहरू पहिले ध्यानपूर्वक सुन्छन्, त्यसपछि प्रत्येक विद्यार्थी जहाँ छ त्यहीँबाट सिकाइ डिजाइन गर्छन्।"}
                </p>
                <p>
                  {language === "en"
                    ? "Beyond the timetable, the school is a community of families, teachers and students who share responsibility for one another. Learning extends into the arts, sport, service and conversation, because character is built as much outside the classroom as within it."
                    : "समय-तालिकाभन्दा बाहिर, यो विद्यालय परिवार, शिक्षक र विद्यार्थीको यस्तो समुदाय हो जहाँ सबैले एकअर्काप्रति जिम्मेवारी बाँड्छन्। सिकाइ कला, खेलकुद, सेवा र संवादमा पनि विस्तार हुन्छ, किनकि चरित्र कक्षाकोठाभित्र मात्र होइन बाहिर पनि निर्माण हुन्छ।"}
                </p>
              </div>

              {/* LEARNING STAGES: animated SVG timeline (illustrative stage labels, no dates) */}
              <figure className="mt-12 m-0">
                <svg viewBox="0 0 600 130" role="img" aria-label={language === "en" ? "Learning stages from early years to secondary" : "प्रारम्भिक बाल्यकालदेखि उच्च माध्यमिकसम्मका सिकाइ चरणहरू"} className="h-auto w-full overflow-visible">
                  <line x1="40" y1="46" x2="560" y2="46" stroke="var(--school-accent)" strokeWidth="2" pathLength={1} strokeDasharray={1} className="edu-draw" />
                  {[
                    { x: 40, en: "Early Years", ne: "प्रारम्भिक बाल्यकाल" },
                    { x: 200, en: "Primary", ne: "प्राथमिक" },
                    { x: 360, en: "Middle", ne: "माध्यमिक" },
                    { x: 560, en: "Secondary", ne: "उच्च माध्यमिक" },
                  ].map((node) => (
                    <g key={node.en}>
                      <circle cx={node.x} cy="46" r="7" fill="var(--school-primary)" />
                      <circle cx={node.x} cy="46" r="13" fill="none" stroke="var(--school-accent)" strokeWidth="1" opacity="0.6" />
                      <text x={node.x} y="90" textAnchor="middle" fontSize="15" fontWeight="600" fill="var(--school-primary)">
                        {language === "en" ? node.en : node.ne}
                      </text>
                    </g>
                  ))}
                </svg>
                <figcaption className="mt-4 text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-[#64748B]">
                  {language === "en" ? "Illustrative stage overview" : "उदाहरणात्मक चरण सिंहावलोकन"}
                </figcaption>
              </figure>

              <a
                href="#academics"
                className="group mt-10 inline-flex items-center gap-4 text-sm font-semibold text-[var(--school-primary)]"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--school-primary)]/25 transition-all duration-500 group-hover:border-[var(--school-accent)] group-hover:bg-[var(--school-accent)]">
                  <span aria-hidden="true" className="transition-transform duration-500 group-hover:translate-x-0.5">→</span>
                </span>
                {t.learnMore}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ACADEMICS: full-bleed editorial band */}
      {schoolConfig.navigation.academics && (
        <section id="academics" aria-labelledby="academics-heading" className="relative scroll-mt-0 overflow-hidden bg-[var(--school-primary)] py-24 text-white sm:py-16 lg:py-24">
          {/* Large decorative numeral, aria-hidden */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -top-10 select-none text-[16rem] font-bold leading-none tracking-tighter text-white/[0.04] sm:text-[24rem]"
          >
            02
          </span>

          <div className="relative mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12 lg:gap-10 lg:px-8">
            <div className="lg:col-span-7">
              <p className="flex items-center gap-4 text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--school-text-on-primary)]">
                <span aria-hidden="true" className="text-white/40">02</span>
                <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                {academicsEyebrow}
              </p>

              <h2 id="academics-heading" className="mt-7 text-5xl font-bold leading-[0.98] tracking-[-0.04em] sm:text-6xl lg:text-[5.25rem]">
                {academicsTitle}
              </h2>
            </div>

            <div className="flex flex-col justify-end gap-10 lg:col-span-4 lg:col-start-9">
              <p className="text-base leading-8 text-white/85 sm:text-lg">{academicsDescription}</p>

              <div className="flex flex-wrap items-center gap-6">
                <a
                  href="#admissions"
                  className="group inline-flex items-center gap-4 rounded-full bg-white py-2 pl-7 pr-2 text-sm font-semibold text-[var(--school-primary)] transition duration-500 hover:bg-[var(--school-accent)]"
                >
                  {t.admissions}
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--school-primary)] text-white transition-transform duration-500 group-hover:rotate-45"
                  >
                    ↗
                  </span>
                </a>
                <a
                  href="#campus"
                  className="text-sm font-semibold text-white underline decoration-white/40 underline-offset-8 transition hover:decoration-[var(--school-accent)]"
                >
                  {t.campus}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CINEMATIC BAND: full-width photograph with the school's own name, no invented claims */}
      {(heroImage || campusImage || aboutImage) && (
        <section aria-label={language === "en" ? "Our school" : "हाम्रो विद्यालय"} className="relative isolate flex h-[64svh] min-h-[420px] items-end overflow-hidden bg-[var(--school-primary)]">
          <Image
            src={(campusImage || aboutImage || heroImage) as string}
            alt=""
            fill
            sizes="100vw"
            className="edu-settle object-cover object-center"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-[var(--school-primary)]/50" />
          <div className="relative mx-auto w-full max-w-7xl px-5 pb-12 sm:px-8 lg:px-8 lg:pb-16">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[var(--school-text-on-primary)]">
              {language === "en" ? "Life at school" : "विद्यालय जीवन"}
            </p>
            <p className="mt-4 max-w-3xl text-4xl font-bold leading-[1.02] tracking-[-0.03em] text-white sm:text-6xl lg:text-7xl">
              {schoolName}
            </p>
          </div>
        </section>
      )}

      {/* AT A GLANCE: existing statistics API, hidden when no figures are available */}
      {statistics.length > 0 && (
        <section aria-labelledby="stats-heading" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-white)]">
                  {language === "en" ? "Our school in numbers" : "संख्यामा हाम्रो विद्यालय"}
                </p>
                <h2 id="stats-heading" className="mt-3 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
                  {language === "en" ? "School at a glance" : "एक नजरमा विद्यालय"}
                </h2>
              </div>
              <div aria-hidden="true" className="hidden h-px flex-1 bg-[var(--school-accent)]/40 lg:mx-10 lg:block" />
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-[#E2E8F0] sm:grid-cols-4">
              {statistics.slice(0, 4).map((statistic, index) => (
                <div key={statistic.id} className="edu-rise bg-white p-6 sm:p-8" style={{ animationDelay: `${index * 120}ms` }}>
                  <dd className="m-0 text-4xl font-bold tracking-tight text-[var(--school-primary)] sm:text-5xl">
                    {statistic.value.toLocaleString()}
                    <span className="text-[var(--school-text-on-white)]">{statistic.suffix}</span>
                  </dd>
                  <dt className="mt-3 text-xs font-medium leading-5 text-[#475569] sm:text-sm">
                    {statistic.label[language]}
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </section>
      )}

      {/* PHOTO STRIP: existing gallery API, shared lightbox, hidden when there are no images */}
      {galleryLightboxImages.length > 0 && (
        <section aria-label={language === "en" ? "Life at school" : "विद्यालय जीवन"} className="bg-white pb-14 sm:pb-20">
          <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-5 sm:grid-cols-3 sm:gap-4 lg:px-8">
            {gallery.slice(0, 3).map((item, index) => (
              <li key={item.id} className={index === 0 ? "col-span-2 sm:col-span-1" : ""}>
                <button
                  type="button"
                  onClick={(event) => openLightbox(galleryLightboxImages, index, event.currentTarget)}
                  aria-label={`${t.viewImage}: ${item.title[language] || item.title.en}`}
                  className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#E2E8F0] sm:aspect-[3/4] lg:aspect-[4/5]"
                >
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    className="edu-settle absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  {item.category && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--school-primary)]">
                      {item.category}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* WHY CHOOSE US: existing valuesSection data, hidden when empty */}
      {schoolValues.length > 0 && (
        <section id="why-choose" aria-labelledby="why-heading" className="scroll-mt-24 bg-[#F4F6F9] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-grey)]">
                {whyEyebrow}
              </p>
              <h2 id="why-heading" className="mt-4 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
                {whyTitle}
              </h2>
            </div>

            <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {schoolValues.map((value, index) => (
                <li
                  key={value.id}
                  className="group rounded-2xl border border-[#E2E8F0] bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,37,69,0.10)] sm:p-8"
                >
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--school-primary)] text-sm font-bold text-[var(--school-text-on-primary)]"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-6 text-xl font-bold text-[var(--school-primary)]">
                    {value.title[language]}
                  </h3>
                  {value.description[language] && (
                    <p className="mt-3 text-sm leading-7 text-[#475569]">
                      {value.description[language]}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* CAMPUS AND FACILITIES: existing campusLife content and gallery images */}
      {schoolConfig.navigation.campusLife && (
        <section id="campus" aria-labelledby="campus-heading" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="grid gap-12">
              <div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-[var(--school-primary)] p-8 text-white sm:p-12">
                {campusImage && (
                  <>
                    <Image
                      src={campusImage}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                    />
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/95 via-[var(--school-primary)]/40 to-transparent" />
                  </>
                )}

                <div className="relative z-10 flex h-full min-h-[280px] flex-col justify-end">
                  <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-primary)]">
                    {campusEyebrow}
                  </p>
                  <h2 id="campus-heading" className="mt-4 max-w-xl text-3xl font-bold leading-tight sm:text-4xl">
                    {campusTitle}
                  </h2>
                  <p className="mt-5 max-w-xl text-sm leading-7 text-white/90 sm:text-base">
                    {campusDescription}
                  </p>
                </div>
              </div>
            </div>

            {/* CAMPUS PHOTOGRAPHS: existing gallery API, shared lightbox */}
            {gallery.length > 0 && (
              <ul className="mt-12 grid gap-4 sm:grid-cols-3">
                {gallery.slice(0, 3).map((item, index) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={(event) =>
                        openLightbox(galleryLightboxImages, index, event.currentTarget)
                      }
                      aria-label={`${t.viewImage}: ${item.title[language] || item.title.en}`}
                      className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden rounded-2xl bg-[#F4F6F9]"
                    >
                      <img
                        src={item.imageUrl}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* FACULTY (existing faculty API) */}
      <section id="faculty" aria-labelledby="faculty-heading" className="scroll-mt-24 bg-[#F4F6F9] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-grey)]">
              {facultyEyebrow}
            </p>
            <h2 id="faculty-heading" className="mt-4 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
              {facultyTitle}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#475569] sm:text-base">{facultyDescription}</p>
          </div>

          {faculty.length === 0 ? (
            <p className="mt-14 rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center text-sm text-[#475569]">
              {t.emptyFaculty}
            </p>
          ) : (
            <ul className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {faculty.map((member) => (
                <li
                  key={member.id}
                  className="group overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,37,69,0.12)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#E2E8F0]">
                    {member.photo ? (
                      <button
                        type="button"
                        onClick={(event) =>
                          openLightbox(
                            facultyLightboxImages,
                            facultyWithPhoto.indexOf(member),
                            event.currentTarget
                          )
                        }
                        aria-label={`${t.viewImage}: ${member.name[language]}`}
                        className="relative block h-full w-full cursor-zoom-in"
                      >
                        <Image
                          src={member.photo}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      </button>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full items-center justify-center text-6xl font-bold text-[var(--school-primary)]/30"
                      >
                        {member.name[language].charAt(0)}
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <h3 className="text-lg font-bold text-[var(--school-primary)]">{member.name[language]}</h3>
                    <p className="mt-1 text-sm font-semibold text-[var(--school-text-on-white)]">
                      {member.position[language]}
                    </p>
                    {member.qualification && (
                      <p className="mt-2 text-xs font-medium text-[#475569]">{member.qualification}</p>
                    )}
                    {member.biography && (
                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#475569]">{member.biography}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* GALLERY (existing gallery API, shared lightbox) */}
      <section id="gallery" aria-labelledby="gallery-heading" className="scroll-mt-24 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-white)]">
                {galleryEyebrow}
              </p>
              <h2 id="gallery-heading" className="mt-4 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
                {galleryTitle}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#475569] sm:text-base">{galleryDescription}</p>
            </div>
          </div>

          {gallery.length === 0 ? (
            <p className="mt-14 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F4F6F9] px-6 py-14 text-center text-sm text-[#475569]">
              {t.emptyGallery}
            </p>
          ) : (
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.map((item, index) => (
                <li key={item.id} className="group relative overflow-hidden rounded-2xl bg-[#F4F6F9]">
                  <button
                    type="button"
                    onClick={(event) =>
                      openLightbox(galleryLightboxImages, index, event.currentTarget)
                    }
                    aria-label={`${t.viewImage}: ${item.title[language] || item.title.en}`}
                    className="relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden text-left"
                  >
                    <img
                      src={item.imageUrl}
                      alt=""
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/85 via-transparent to-transparent" />
                    <span className="absolute bottom-0 left-0 right-0 p-5">
                      {item.category && (
                        <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--school-text-on-primary)]">
                          {item.category}
                        </span>
                      )}
                      <span className="mt-1 block text-base font-semibold text-white">
                        {item.title[language] || item.title.en}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* STORIES (existing stories API): one accessible link per card */}
      <section id="stories" aria-labelledby="stories-heading" className="scroll-mt-24 bg-[#F4F6F9] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-grey)]">
              {storiesEyebrow}
            </p>
            <h2 id="stories-heading" className="mt-4 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
              {storiesTitle}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#475569] sm:text-base">{storiesDescription}</p>
          </div>

          {stories.length === 0 ? (
            <p className="mt-14 rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center text-sm text-[#475569]">
              {t.emptyStories}
            </p>
          ) : (
            <ul className="mt-14 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {stories.map((story) => {
                const storyTitle = story.title[language];
                const storyHref = safeHttpsUrl(story.videoUrl);
                const imageUrl = story.thumbnail || getYouTubeThumbnail(story.videoUrl);

                const cardBody = (
                  <>
                    <span className="relative block aspect-video overflow-hidden bg-[var(--school-primary)]">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : null}
                      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-lg text-[var(--school-primary)] shadow-xl transition-transform duration-300 group-hover:scale-110">
                          ▶
                        </span>
                      </span>
                      {story.category && (
                        <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--school-primary)]">
                          {story.category}
                        </span>
                      )}
                    </span>

                    <span className="block p-6">
                      <span className="block text-lg font-bold leading-snug text-[var(--school-primary)]">
                        {storyTitle}
                      </span>
                      {story.description[language] && (
                        <span className="mt-3 block line-clamp-3 text-sm leading-7 text-[#475569]">
                          {story.description[language]}
                        </span>
                      )}
                      {storyHref && (
                        <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--school-text-on-white)]">
                          {t.watch}
                          <span aria-hidden="true">↗</span>
                        </span>
                      )}
                    </span>
                  </>
                );

                return (
                  <li
                    key={story.id}
                    className="group overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,37,69,0.12)]"
                  >
                    {storyHref ? (
                      <a
                        href={storyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.watch}: ${storyTitle}`}
                        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--school-accent)]"
                      >
                        {cardBody}
                      </a>
                    ) : (
                      <div>{cardBody}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* NEWS AND NOTICES (existing notices API) */}
      {schoolConfig.navigation.notices && (
        <section id="notices" aria-labelledby="notices-heading" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-white)]">
                {noticesEyebrow}
              </p>
              <h2 id="notices-heading" className="mt-4 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
                {noticesTitle}
              </h2>
              <p className="mt-4 text-sm leading-7 text-[#475569] sm:text-base">{noticesDescription}</p>
            </div>

            {notices.length === 0 ? (
              <p className="mt-14 rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F4F6F9] px-6 py-14 text-center text-sm text-[#475569]">
                {t.emptyNotices}
              </p>
            ) : (
              <ul className="mt-14 grid gap-6 md:grid-cols-2">
                {notices.map((notice) => {
                  const noticeDate = formatDateSafe(`${notice.date}T12:00:00`, dateLocaleFor(language), {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const attachmentHref = safeHttpsUrl(notice.attachmentUrl);

                  return (
                    <li
                      key={notice.id}
                      className="flex flex-col rounded-2xl border border-[#E2E8F0] bg-white p-6 transition duration-300 hover:border-[var(--school-accent)]/60 hover:shadow-[0_14px_34px_rgba(11,37,69,0.08)] sm:p-8"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <span className="rounded-full bg-[#EEF2FF] px-3 py-1 text-xs font-semibold text-[var(--school-text-on-white)]">
                          {notice.category[language]}
                        </span>
                        {noticeDate && (
                          <time dateTime={notice.date} className="text-xs font-medium text-[#475569]">
                            {noticeDate}
                          </time>
                        )}
                      </div>

                      {notice.image && (
                        <button
                          type="button"
                          onClick={(event) =>
                            openLightbox(
                              noticeLightboxImages,
                              noticesWithImage.indexOf(notice),
                              event.currentTarget
                            )
                          }
                          aria-label={`${t.viewImage}: ${notice.title[language]}`}
                          className="relative mt-5 block aspect-[16/9] w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#F4F6F9]"
                        >
                          <Image
                            src={notice.image}
                            alt=""
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover transition-transform duration-500 hover:scale-[1.02]"
                          />
                        </button>
                      )}

                      <h3 className="mt-5 text-xl font-bold leading-snug text-[var(--school-primary)]">
                        {notice.title[language]}
                      </h3>
                      <p className="mt-3 flex-1 text-sm leading-7 text-[#475569]">
                        {notice.description[language]}
                      </p>

                      {attachmentHref && (
                        <a
                          href={attachmentHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-[var(--school-primary)]/25 px-5 py-2.5 text-sm font-semibold text-[var(--school-primary)] transition hover:bg-[var(--school-primary)] hover:text-white"
                        >
                          {t.viewPdf}
                          <span aria-hidden="true">↗</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      )}

      {/* EVENTS (existing events API) */}
      <section id="events" aria-labelledby="events-heading" className="scroll-mt-24 bg-[#F4F6F9] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-grey)]">
              {eventsEyebrow}
            </p>
            <h2 id="events-heading" className="mt-4 text-3xl font-bold tracking-tight text-[var(--school-primary)] sm:text-4xl">
              {eventsTitle}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#475569] sm:text-base">{eventsDescription}</p>
          </div>

          {events.length === 0 ? (
            <p className="mt-14 rounded-2xl border border-dashed border-[#CBD5E1] bg-white px-6 py-14 text-center text-sm text-[#475569]">
              {t.emptyEvents}
            </p>
          ) : (
            <ul className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {events.map((event) => {
                const locale = dateLocaleFor(language);
                const dayNumber = formatDateSafe(event.startDate, locale, { day: "numeric" });
                const monthShort = formatDateSafe(event.startDate, locale, { month: "short" });
                const startLabel = formatDateSafe(event.startDate, locale, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                });
                const endLabel = formatDateSafe(event.endDate, locale, {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                });

                return (
                  <li
                    key={event.id}
                    className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(11,37,69,0.12)]"
                  >
                    {event.image ? (
                      <button
                        type="button"
                        onClick={(clickEvent) =>
                          openLightbox(
                            eventLightboxImages,
                            eventsWithImage.indexOf(event),
                            clickEvent.currentTarget
                          )
                        }
                        aria-label={`${t.viewImage}: ${event.title[language]}`}
                        className="relative block aspect-[16/10] w-full cursor-zoom-in overflow-hidden bg-[#E2E8F0]"
                      >
                        <img
                          src={event.image}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      </button>
                    ) : null}

                    <div className="flex flex-1 flex-col p-6">
                      {dayNumber && (
                        <div className="flex items-center gap-4">
                          <span className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-[var(--school-primary)] text-[var(--school-text-on-primary)]">
                            <span className="text-2xl font-bold leading-none">{dayNumber}</span>
                            {monthShort && (
                              <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider">{monthShort}</span>
                            )}
                          </span>
                          {startLabel && (
                            <time dateTime={event.startDate} className="text-sm font-medium text-[#475569]">
                              {startLabel}
                            </time>
                          )}
                        </div>
                      )}

                      <h3 className="mt-5 text-lg font-bold leading-snug text-[var(--school-primary)]">
                        {event.title[language]}
                      </h3>

                      {event.description?.[language] && (
                        <p className="mt-3 line-clamp-3 text-sm leading-7 text-[#475569]">
                          {event.description[language]}
                        </p>
                      )}

                      <div className="mt-auto space-y-1 pt-5 text-xs text-[#475569]">
                        {event.location && (
                          <p>
                            <span className="font-semibold text-[var(--school-text-on-white)]">{t.venue}: </span>
                            {event.location}
                          </p>
                        )}
                        {endLabel && (
                          <p>
                            <span className="font-semibold text-[var(--school-text-on-white)]">{t.concludes}: </span>
                            <time dateTime={event.endDate ?? undefined}>{endLabel}</time>
                          </p>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* ADMISSIONS (existing AdmissionForm and submission logic, unchanged) */}
      {schoolConfig.navigation.admissions && (
        <section id="admissions" aria-labelledby="admissions-heading" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-8">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-white)]">
                {admissionsEyebrow}
              </p>
              <h2 id="admissions-heading" className="mt-4 text-3xl font-bold leading-tight tracking-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                {admissionsTitle}
              </h2>
              <p className="mt-6 text-base leading-8 text-[#475569]">{admissionsDescription}</p>

              <dl className="mt-10 space-y-6 border-t border-[#E2E8F0] pt-8">
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#475569]">{t.email}</dt>
                  <dd className="mt-2 break-all text-sm font-semibold text-[var(--school-primary)]">
                    <a href={`mailto:${schoolConfig.contact.email}`} className="hover:underline">
                      {schoolConfig.contact.email}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#475569]">{t.phone}</dt>
                  <dd className="mt-2 text-sm font-semibold text-[var(--school-primary)]">
                    <a href={`tel:${schoolConfig.contact.phone}`} className="hover:underline">
                      {schoolConfig.contact.phone}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-3xl border border-[#E2E8F0] bg-[#F4F6F9] p-6 sm:p-10">
              <h3 className="text-2xl font-bold text-[var(--school-primary)]">{admissionsFormTitle}</h3>
              <p className="mt-2 text-sm leading-7 text-[#475569]">{admissionsFormDescription}</p>
              <div className="mt-8">
                <AdmissionForm language={language} />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* MAP (existing component, renders only with a configured embed URL) */}
      <SchoolMapSection language={language} />

      {/* FOOTER */}
      <footer id="footer" className="scroll-mt-24 bg-[var(--school-primary)] text-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:grid-cols-2 lg:grid-cols-4 lg:px-8 lg:py-20">
          <div className="sm:col-span-2 lg:col-span-1">
            <a href="#home" className="inline-flex items-center gap-3">
              {schoolLogo ? (
                <Image src={schoolLogo} alt={schoolLogoAlt} width={48} height={48} className="h-12 w-12 shrink-0 object-contain" />
              ) : (
                <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-lg font-bold text-[var(--school-text-on-primary)]">
                  {schoolName.charAt(0)}
                </span>
              )}
              <span className="text-lg font-bold">{schoolName}</span>
            </a>
            <p className="mt-6 max-w-sm text-sm leading-7 text-white/80">
              {schoolConfig.footer.description[language]}
            </p>
            <p className="mt-4 max-w-sm text-xs leading-6 text-white/70">{description}</p>
          </div>

          <nav aria-label={t.quickLinks}>
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--school-text-on-primary)]">
              {t.quickLinks}
            </h3>
            <ul className="mt-6 space-y-3 text-sm text-white/85">
              {navItems.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="transition hover:text-white hover:underline underline-offset-4">
                    {item.label}
                  </a>
                </li>
              ))}
              <li className="pt-3">
                <a href="/admin/login" className="inline-flex items-center gap-2 font-medium text-white transition hover:underline underline-offset-4">
                  {t.portalLogin}
                  <Arrow diagonal />
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--school-text-on-primary)]">{t.contact}</h3>
            <dl className="mt-6 space-y-5 text-sm">
              <div>
                <dt className="text-xs text-white/65">{t.address}</dt>
                <dd className="mt-1 leading-7 text-white/90">{address}</dd>
              </div>
              <div>
                <dt className="text-xs text-white/65">{t.phone}</dt>
                <dd className="mt-1">
                  <a href={`tel:${schoolConfig.contact.phone}`} className="hover:underline underline-offset-4">
                    {schoolConfig.contact.phone}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-white/65">{t.email}</dt>
                <dd className="mt-1 break-all">
                  <a href={`mailto:${schoolConfig.contact.email}`} className="hover:underline underline-offset-4">
                    {schoolConfig.contact.email}
                  </a>
                </dd>
              </div>
            </dl>

            {/* EXISTING FOOTER SOCIAL COMPONENT (API-driven, unchanged) */}
            <SchoolSocialLinks language={language} />
          </div>
        </div>

        <div className="border-t border-white/15">
          <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between lg:px-8">
            <p>
              © {new Date().getFullYear()} {schoolName}. {t.copyright}
            </p>
          </div>
        </div>
      </footer>

      {/* SHARED LIGHTBOX: grouped images, arrow keys, Escape, focus management, scroll lock */}
      {lightbox && (() => {
        const current = lightbox.images[lightbox.index];
        const total = lightbox.images.length;
        const isFirst = lightbox.index === 0;
        const isLast = lightbox.index === total - 1;

        return (
          <div
            ref={lightboxDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={t.imageViewer}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
            onClick={closeLightbox}
          >
            <p aria-live="polite" className="absolute left-5 top-5 text-sm font-medium text-white/85">
              <span className="sr-only">{language === "en" ? "Image" : "तस्बिर"} </span>
              {lightbox.index + 1} / {total}
            </p>

            <button
              ref={lightboxCloseRef}
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                closeLightbox();
              }}
              aria-label={t.closeViewer}
              className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-3xl leading-none text-white transition hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
            >
              <span aria-hidden="true">×</span>
            </button>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLightbox((c) => (c && c.index > 0 ? { ...c, index: c.index - 1 } : c));
                  }}
                  disabled={isFirst}
                  aria-label={language === "en" ? "Previous image" : "अघिल्लो तस्बिर"}
                  className="absolute left-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-3xl leading-none text-white transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:left-6"
                >
                  <span aria-hidden="true">‹</span>
                </button>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    setLightbox((c) =>
                      c && c.index < c.images.length - 1 ? { ...c, index: c.index + 1 } : c
                    );
                  }}
                  disabled={isLast}
                  aria-label={language === "en" ? "Next image" : "अर्को तस्बिर"}
                  className="absolute right-3 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-3xl leading-none text-white transition hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white sm:right-6"
                >
                  <span aria-hidden="true">›</span>
                </button>
              </>
            )}

            <div
              className="relative h-[80vh] w-full max-w-6xl"
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          </div>
        );
      })()}
    </main>
  );
}