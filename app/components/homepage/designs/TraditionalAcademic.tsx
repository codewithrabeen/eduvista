"use client";

import Image from "next/image";
import { MapPin } from "lucide-react";
import { FaFacebookF, FaInstagram, FaYoutube, FaTiktok } from "react-icons/fa";
import { useEffect, useState } from "react";
import {
  schoolConfig as defaultSchoolConfig,
  type SchoolConfig,
} from "../../../config/school";

import AdmissionForm from "../../../admission-form";
import SchoolSocialLinks from "../SchoolSocialLinks";
import SchoolMapSection from "../SchoolMapSection";

import {
  safeHttpsUrl,
  getCampusMapLink,
  getValidFoundingYear,
} from "./mapLinks";
import {
  resolveBrandColor,
  readableTextOn,
} from "./brandColors";

type Language = "en" | "ne";

// Fields read from /api/public/school-branding. Matches the fields that
// SchoolSocialLinks.tsx and SchoolMapSection.tsx already consume.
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
  title: {
    en: string;
    ne: string;
  };
  description: string;
  imageUrl: string;
  category: string;
};

type PublicStatistic = {
  id: string;
  label: {
    en: string;
    ne: string;
  };
  value: number;
  suffix: string;
  icon: string;
};

type PublicStory = {
  id: string;
  title: {
    en: string;
    ne: string;
  };
  description: {
    en: string;
    ne: string;
  };
  videoUrl: string;
  thumbnail: string;
  category: string;
};

const content = {
  en: {
    announcement: "Admissions are open — begin your journey with us.",
    home: "Home",
    about: "About Us",
    academics: "Academics",
    campusLife: "Campus Life",
    notices: "Notices",
    admissions: "Admissions",
    explore: "Explore Our School",
    discover: "Discover more",
    learnMore: "Learn more",
    heroEyebrow: "A place to learn, grow and belong",
    heroTitle: "Building bright minds for a better tomorrow.",
    heroDescription:
      "A welcoming learning community where curiosity is encouraged, character is nurtured, and every student is inspired to reach their potential.",
    primaryCta: "Explore Academics",
    secondaryCta: "Admission Enquiry",
    welcomeLabel: "Welcome to our school",
    aboutTitle: "Education that goes beyond the classroom.",
    aboutDescription:
      "We believe meaningful education combines strong academic foundations with creativity, confidence, kindness, and practical life skills.",
    aboutDescription2:
      "Our goal is to help every learner discover their strengths and become a thoughtful, capable member of society.",
    aboutCta: "Discover our approach",
    valuesTitle: "What makes our community special",
    valuesSubtitle: "The principles that guide every learning experience.",
    faculty: {
      label: "Our team",
      title: "Meet Our Faculty",
      description:
        "Learn from experienced educators dedicated to helping every student succeed.",
      empty: "Faculty information will be available soon.",
    },
    gallery: {
      label: "Our gallery",
      title: "Life at Our School",
      description:
        "Explore the moments, activities, and memories that make our school special.",
      empty: "Gallery images will be available soon.",
    },
    values: [
      {
        mark: "✦",
        title: "Academic Excellence",
        description:
          "Build strong foundations through meaningful lessons and a love of learning.",
      },
      {
        mark: "◆",
        title: "Character & Values",
        description:
          "Develop responsibility, respect, empathy, and integrity every day.",
      },
      {
        mark: "●",
        title: "Creativity & Discovery",
        description:
          "Ask questions, explore ideas, and learn through hands-on experiences.",
      },
    ],
    academicsLabel: "Learning pathways",
    academicsTitle: "Learning designed for every stage.",
    academicsDescription:
      "Supportive teaching and engaging experiences help students move forward with confidence.",
    programs: [
      {
        title: "Early Learning",
        description:
          "A caring introduction to learning through play, discovery, and social development.",
        tag: "Curiosity begins",
      },
      {
        title: "School Education",
        description:
          "A balanced academic journey that builds knowledge, discipline, and confidence.",
        tag: "Foundations for life",
      },
      {
        title: "Senior Studies",
        description:
          "Focused learning that prepares students for higher education and future careers.",
        tag: "Prepare for tomorrow",
      },
    ],
    campusLabel: "Life at school",
    campusTitle: "More than lessons. A place to belong.",
    campusDescription:
      "Learning continues through friendships, activities, teamwork, and shared experiences.",
    campusFeatures: [
      "Sports and physical wellbeing",
      "Creative arts and cultural activities",
      "Clubs, teamwork, and student leadership",
    ],
    noticesLabel: "Latest updates",
    noticesTitle: "News from our school",
    noticesDescription:
      "Stay connected with announcements and important school updates.",
    noticeDate: "Latest announcement",
    viewAll: "View all notices",
    admissionLabel: "Your next chapter starts here",
    admissionTitle: "Give your child a place to grow.",
    admissionDescription:
      "Get in touch with our team to learn about admissions, programs, and school life.",
    contactUs: "Contact our school",
    footerDescription:
      "Growing minds, building character, and inspiring a brighter future.",
    quickLinks: "Quick links",
    portalLogin: "Portal Login",
    contact: "Contact",
    address: "Address",
    email: "Email",
    phone: "Phone",
    followUs: "Connect with us",
    copyright: "All rights reserved.",
    demoNote:
      "Demo school content — customize this information for each school.",
  },

  ne: {
    announcement: "भर्ना खुला छ — हाम्रो साथमा नयाँ यात्रा सुरु गर्नुहोस्।",
    home: "गृहपृष्ठ",
    about: "हाम्रो बारेमा",
    academics: "शैक्षिक कार्यक्रम",
    campusLife: "विद्यालय जीवन",
    notices: "सूचनाहरू",
    admissions: "भर्ना",
    explore: "विद्यालय चिनौँ",
    discover: "थप जान्नुहोस्",
    learnMore: "थप जानकारी",
    heroEyebrow: "सिक्ने, बढ्ने र अघि बढ्ने ठाउँ",
    heroTitle: "उज्ज्वल भविष्यका लागि सक्षम विद्यार्थी निर्माण।",
    heroDescription:
      "जिज्ञासालाई प्रोत्साहन गर्ने, असल चरित्र विकास गर्ने र प्रत्येक विद्यार्थीलाई आफ्नो क्षमता पहिचान गर्न प्रेरित गर्ने सिकाइ समुदाय।",
    primaryCta: "शैक्षिक कार्यक्रम",
    secondaryCta: "भर्नाबारे सोध्नुहोस्",
    welcomeLabel: "हाम्रो विद्यालयमा स्वागत छ",
    aboutTitle: "कक्षाकोठाभन्दा फराकिलो शिक्षा।",
    aboutDescription:
      "हामी गुणस्तरीय शिक्षासँगै सिर्जनशीलता, आत्मविश्वास, दयालुपन र जीवनोपयोगी सीपलाई महत्त्व दिन्छौँ।",
    aboutDescription2:
      "प्रत्येक विद्यार्थीले आफ्नो क्षमता पहिचान गरी समाजको जिम्मेवार र सक्षम सदस्य बन्न सकोस् भन्ने हाम्रो लक्ष्य हो।",
    aboutCta: "हाम्रो शिक्षण पद्धति",
    valuesTitle: "हाम्रो समुदायका विशेषताहरू",
    valuesSubtitle: "हरेक सिकाइ अनुभवलाई मार्गदर्शन गर्ने सिद्धान्तहरू।",
    faculty: {
      label: "हाम्रो टोली",
      title: "हाम्रा शिक्षकहरू",
      description: "हरेक विद्यार्थीको सफलताका लागि समर्पित अनुभवी शिक्षकहरू।",
      empty: "शिक्षकहरूको विवरण चाँडै उपलब्ध हुनेछ।",
    },
    gallery: {
      label: "हाम्रो ग्यालरी",
      title: "हाम्रो विद्यालयका झलकहरू",
      description:
        "हाम्रो विद्यालयका गतिविधि, कार्यक्रम र अविस्मरणीय क्षणहरू हेर्नुहोस्।",
      empty: "ग्यालरीका तस्बिरहरू चाँडै उपलब्ध हुनेछन्।",
    },
    values: [
      {
        mark: "✦",
        title: "शैक्षिक उत्कृष्टता",
        description: "प्रभावकारी शिक्षण र सिक्ने रुचिमार्फत बलियो आधार निर्माण।",
      },
      {
        mark: "◆",
        title: "चरित्र र संस्कार",
        description: "जिम्मेवारी, सम्मान, सहानुभूति र इमानदारीको विकास।",
      },
      {
        mark: "●",
        title: "सिर्जनशीलता र खोज",
        description: "प्रश्न गर्ने, नयाँ विचार खोज्ने र व्यवहारबाट सिक्ने अवसर।",
      },
    ],
    academicsLabel: "सिकाइका अवसरहरू",
    academicsTitle: "हरेक चरणका लागि उपयुक्त सिकाइ।",
    academicsDescription:
      "सहयोगी शिक्षक र रोचक सिकाइ अनुभवले विद्यार्थीलाई आत्मविश्वासका साथ अघि बढ्न मद्दत गर्छ।",
    programs: [
      {
        title: "प्रारम्भिक सिकाइ",
        description: "खेल, खोज र सामाजिक विकासमार्फत सिकाइको रमाइलो सुरुवात।",
        tag: "जिज्ञासाको सुरुवात",
      },
      {
        title: "विद्यालय शिक्षा",
        description: "ज्ञान, अनुशासन र आत्मविश्वास विकास गर्ने सन्तुलित शिक्षा।",
        tag: "जीवनको बलियो आधार",
      },
      {
        title: "उच्च कक्षा",
        description: "उच्च शिक्षा र भविष्यको करियरका लागि तयारी गराउने सिकाइ।",
        tag: "भविष्यको तयारी",
      },
    ],
    campusLabel: "विद्यालयको जीवन",
    campusTitle: "पाठभन्दा बढी, आफ्नोपनको अनुभूति।",
    campusDescription: "मित्रता, गतिविधि, सहकार्य र साझा अनुभवबाट पनि सिकाइ अगाडि बढ्छ।",
    campusFeatures: [
      "खेलकुद र शारीरिक स्वास्थ्य",
      "सिर्जनात्मक कला र सांस्कृतिक गतिविधि",
      "क्लब, सहकार्य र विद्यार्थी नेतृत्व",
    ],
    noticesLabel: "नयाँ जानकारी",
    noticesTitle: "विद्यालयका समाचार",
    noticesDescription: "सूचना, कार्यक्रम र विद्यालयका महत्त्वपूर्ण अपडेटहरू।",
    noticeDate: "नयाँ सूचना",
    viewAll: "सबै सूचना हेर्नुहोस्",
    admissionLabel: "तपाईंको नयाँ यात्रा यहाँबाट सुरु हुन्छ",
    admissionTitle: "तपाईंको बच्चालाई अघि बढ्ने अवसर दिनुहोस्।",
    admissionDescription:
      "भर्ना, शैक्षिक कार्यक्रम र विद्यालय जीवनबारे जानकारी लिन हामीलाई सम्पर्क गर्नुहोस्।",
    contactUs: "सम्पर्क गर्नुहोस्",
    footerDescription: "ज्ञानको विकास, असल चरित्र निर्माण र उज्ज्वल भविष्यको प्रेरणा।",
    quickLinks: "छिटो लिङ्कहरू",
    portalLogin: "पोर्टल लगइन",
    contact: "सम्पर्क",
    address: "ठेगाना",
    email: "इमेल",
    phone: "फोन",
    followUs: "हामीसँग जोडिनुहोस्",
    copyright: "सर्वाधिकार सुरक्षित।",
    demoNote: "नमुना विद्यालय सामग्री — प्रत्येक विद्यालयअनुसार यो जानकारी बदल्नुहोस्।",
  },
};

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

type LightboxImage = { src: string; alt: string };

// Formats a date string safely. Returns null for missing or invalid input so
// callers can hide the date instead of showing "Invalid Date".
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

// Builds a YouTube thumbnail URL from a watch, youtu.be, or embed link.
// Returns "" when no video id can be read, so the card falls back to a play glyph.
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

const DATE_LOCALE_FOR = (language: Language) =>
  language === "ne" ? "ne-NP" : "en-GB";


// Neutral surface used for light sections. Matches the ivory in the design.
const IVORY = "#FFFEFA";

export default function TraditionalAcademic() {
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

  // Single shared lightbox for every clickable image on the page
  // (notices, events, gallery, faculty).
  const [lightboxImage, setLightboxImage] = useState<LightboxImage | null>(
    null
  );

  useEffect(() => {
    async function loadSchoolConfig() {
      try {
        const response = await fetch("/api/public/school", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Failed to load school configuration");
        }

        const data: SchoolConfig = await response.json();

        setSchoolConfig(data);
      } catch (error) {
        console.error("Unable to load school configuration:", error);
      }
    }

    loadSchoolConfig();
  }, []);

  // Same endpoint and fields that SchoolSocialLinks and SchoolMapSection use.
  useEffect(() => {
    let active = true;
    async function loadBranding() {
      try {
        const response = await fetch("/api/public/school-branding", {
          cache: "no-store",
        });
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

  useEffect(() => {
    if (!lightboxImage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setLightboxImage(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lightboxImage]);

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
        const data = await response.json();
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
  const schoolName = schoolConfig.name[language];
  const schoolLogo = schoolConfig.logo.src;
  const schoolLogoAlt = schoolConfig.logo.alt[language];
  const tagline = schoolConfig.tagline[language];
  const description = schoolConfig.description[language];
  const address = schoolConfig.contact.address[language];

  const heroEyebrow = schoolConfig.hero.eyebrow[language] || t.heroEyebrow;
  const heroTitle = schoolConfig.hero.title[language] || t.heroTitle;
  const heroDescription =
    schoolConfig.hero.description[language] || t.heroDescription;

  const aboutEyebrow = schoolConfig.about.eyebrow[language] || t.welcomeLabel;
  const aboutTitle = schoolConfig.about.title[language] || t.aboutTitle;
  const aboutDescription =
    schoolConfig.about.description[language] || t.aboutDescription;
  const aboutDescription2 =
    schoolConfig.about.description2[language] || t.aboutDescription2;
  const aboutImage = schoolConfig.about.image;

  const academicsEyebrow =
    schoolConfig.academics.eyebrow[language] || t.academicsLabel;
  const academicsTitle =
    schoolConfig.academics.title[language] || t.academicsTitle;
  const academicsDescription =
    schoolConfig.academics.description[language] || t.academicsDescription;

  const campusLifeEyebrow =
    schoolConfig.campusLife.eyebrow[language] || t.campusLabel;
  const campusLifeTitle =
    schoolConfig.campusLife.title[language] || t.campusTitle;
  const campusLifeDescription =
    schoolConfig.campusLife.description[language] || t.campusDescription;
  const campusLifeImage = schoolConfig.campusLife.image;

  const heroImage = schoolConfig.hero.image || aboutImage || campusLifeImage;

  const valuesSectionTitle =
    schoolConfig.valuesSection.title[language] || t.valuesTitle;
  const schoolValues = schoolConfig.valuesSection.values;

  const noticesEyebrow =
    schoolConfig.noticesSection.eyebrow[language] || t.noticesLabel;
  const noticesTitle =
    schoolConfig.noticesSection.title[language] || t.noticesTitle;
  const noticesDescription =
    schoolConfig.noticesSection.description[language] || t.noticesDescription;

  const galleryEyebrow =
    schoolConfig.gallerySection.eyebrow[language] || "Our Gallery";
  const galleryTitle =
    schoolConfig.gallerySection.title[language] ||
    "Life, learning, and memories";
  const galleryDescription =
    schoolConfig.gallerySection.description[language] ||
    "Explore moments from our classrooms, celebrations, activities, and everyday school life.";

  const facultyEyebrow =
    schoolConfig.facultySection.eyebrow[language] || "Our Faculty";
  const facultyTitle =
    schoolConfig.facultySection.title[language] || "Meet our teachers";
  const facultyDescription =
    schoolConfig.facultySection.description[language] ||
    "Meet the dedicated educators who guide and inspire our students.";

  const storiesEyebrow =
    schoolConfig.storiesSection.eyebrow[language] || "Our Stories";
  const storiesTitle =
    schoolConfig.storiesSection.title[language] ||
    "Every student has a story";
  const storiesDescription =
    schoolConfig.storiesSection.description[language] ||
    "Discover the experiences and achievements of our school community.";

  const eventsEyebrow =
    schoolConfig.eventsSection.eyebrow[language] || "School Events";
  const eventsTitle =
    schoolConfig.eventsSection.title[language] ||
    "Upcoming events and activities";
  const eventsDescription =
    schoolConfig.eventsSection.description[language] ||
    "Discover what's happening in our school community.";

  const admissionsEyebrow =
    schoolConfig.admissionsSection.eyebrow[language] || "Start your journey";
  const admissionsTitle =
    schoolConfig.admissionsSection.title[language] ||
    "Give your child a brighter future";
  const admissionsDescription =
    schoolConfig.admissionsSection.description[language] ||
    "Take the first step towards quality education. Contact us or submit an admission inquiry today.";
  const admissionsFormTitle =
    schoolConfig.admissionsSection.formTitle[language] || "Admission inquiry";
  const admissionsFormDescription =
    schoolConfig.admissionsSection.formDescription[language] ||
    "Fill in the details below and our team will contact you.";

  // BRAND COLOURS: the configured palette is used as-is. Contrast is handled
  // by choosing the text colour for each surface, never by changing the palette.
  const primaryColor = resolveBrandColor(schoolConfig.branding.primary, "#142B45");
  const accentColor = resolveBrandColor(schoolConfig.branding.accent, "#B08D46");

  // Accent used as text on the navy surface (falls back to white or ink if unreadable).
  const accentTextOnPrimary = readableTextOn(primaryColor, accentColor);
  // Accent used as text on ivory/light surfaces. Falls back to the primary colour when
  // the accent is too light to read on ivory, so the text stays legible.
  const accentTextOnLight =
    readableTextOn(IVORY, accentColor) === accentColor ? accentColor : primaryColor;

  // FOUNDING YEAR: optional. Read only if the existing runtime config or branding
  // response already includes a valid value. Otherwise the badge is hidden.
  const foundingYear =
    getValidFoundingYear(
      (schoolConfig as unknown as Record<string, unknown>).foundedYear
    ) ??
    getValidFoundingYear(
      (branding as unknown as Record<string, unknown>).foundedYear
    );

  // MAP LINK: derived only from the configured mapEmbedUrl. Hidden when no location
  // can be read reliably.
  const campusMapLink = getCampusMapLink(branding.mapEmbedUrl);

  // SOCIAL LINKS: validated https URLs from the branding endpoint only.
  const socialCandidates = [
    {
      label: "Facebook",
      href: safeHttpsUrl(branding.facebookUrl),
      icon: <FaFacebookF className="h-4 w-4" aria-hidden="true" />,
    },
    {
      label: "Instagram",
      href: safeHttpsUrl(branding.instagramUrl),
      icon: <FaInstagram className="h-4 w-4" aria-hidden="true" />,
    },
    {
      label: "YouTube",
      href: safeHttpsUrl(branding.youtubeUrl),
      icon: <FaYoutube className="h-4 w-4" aria-hidden="true" />,
    },
    {
      label: "TikTok",
      href: safeHttpsUrl(branding.tiktokUrl),
      icon: <FaTiktok className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  // Only platforms with a valid https URL are shown. href is narrowed to string here.
  const socialLinks = socialCandidates.flatMap((item) =>
    item.href ? [{ ...item, href: item.href }] : []
  );

  const navItems = [
    { label: t.home, href: "#home", show: true },
    { label: t.about, href: "#about", show: schoolConfig.navigation.about },
    {
      label: t.academics,
      href: "#academics",
      show: schoolConfig.navigation.academics,
    },
    {
      label: t.campusLife,
      href: "#campus-life",
      show: schoolConfig.navigation.campusLife,
    },
    { label: t.faculty.title, href: "#faculty", show: true },
    { label: t.gallery.title, href: "#gallery", show: true },
    {
      label: language === "en" ? "Stories" : "कथाहरू",
      href: "#stories",
      show: true,
    },
    {
      label: t.notices,
      href: "#notices",
      show: schoolConfig.navigation.notices,
    },
  ].filter((item) => item.show);

  return (
    <main
      className="min-h-screen bg-[#FFFEFA] text-[#1C1F2A] antialiased"
      style={
        {
          "--school-primary": primaryColor,
          "--school-accent": accentColor,
          "--school-text-on-primary": accentTextOnPrimary,
          "--school-text-on-light": accentTextOnLight,
        } as import("react").CSSProperties
      }
    >
      {/* ANNOUNCEMENT BAR */}
      <div className="bg-[var(--school-primary)] px-4 py-2.5 text-center text-xs font-medium tracking-[0.08em] text-white sm:text-sm">
        <span
          aria-hidden="true"
          className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[var(--school-accent)] align-middle"
        />
        {t.announcement}
      </div>

      {/* INSTITUTIONAL HEADER */}
      <header
        className={`sticky top-0 z-50 border-b border-[var(--school-primary)]/15 transition-all duration-300 ${
          scrolled
            ? "bg-[#FFFEFA]/[0.98] shadow-md backdrop-blur-lg"
            : "bg-[#FFFEFA]"
        }`}
      >
        {/* UTILITY BAR: map link (only when a location is readable), language, portal */}
        <div className="hidden border-b border-[var(--school-primary)]/15 bg-[var(--school-primary)] lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-8 py-2">
            {campusMapLink ? (
              <a
                href={campusMapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/85 transition hover:text-[var(--school-text-on-primary)]"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {language === "en" ? "Find Our Campus" : "हाम्रो क्याम्पस खोज्नुहोस्"}
                <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span aria-hidden="true" />
            )}

            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`transition ${
                    language === "en"
                      ? "font-bold text-[var(--school-text-on-primary)]"
                      : "text-white/75 hover:text-white"
                  }`}
                  aria-pressed={language === "en"}
                >
                  EN
                </button>

                <span aria-hidden="true" className="text-white/35">|</span>

                <button
                  type="button"
                  onClick={() => setLanguage("ne")}
                  className={`transition ${
                    language === "ne"
                      ? "font-bold text-[var(--school-text-on-primary)]"
                      : "text-white/75 hover:text-white"
                  }`}
                  aria-pressed={language === "ne"}
                >
                  नेपाली
                </button>
              </div>

              <span aria-hidden="true" className="h-3.5 w-px bg-white/30" />

              <a
                href="/admin/login"
                className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90 transition hover:text-[var(--school-text-on-primary)]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="11" width="18" height="11" rx="2" />
                  <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                </svg>
                {t.portalLogin}
              </a>
            </div>
          </div>
        </div>

        {/* SCHOOL IDENTITY (tagline appears here only) */}
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:py-5">
          <a href="#home" className="flex min-w-0 items-center gap-3.5">
            {schoolLogo ? (
              <Image
                src={schoolLogo}
                alt={schoolLogoAlt}
                width={58}
                height={58}
                className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center border border-[var(--school-accent)] bg-[var(--school-primary)] text-2xl font-bold text-[var(--school-text-on-primary)] sm:h-14 sm:w-14"
              >
                {schoolName.charAt(0)}
              </span>
            )}

            <span className="min-w-0">
              <span className="block truncate text-lg font-bold tracking-tight text-[var(--school-primary)] sm:text-xl lg:text-2xl">
                {schoolName}
              </span>
              <span className="mt-1 block truncate text-[10px] font-medium uppercase tracking-[0.13em] text-[var(--school-text-on-light)] sm:text-[11px]">
                {tagline}
              </span>
            </span>
          </a>

          {/* MOBILE ACTIONS */}
          <div className="flex shrink-0 items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() =>
                setLanguage((current) => (current === "en" ? "ne" : "en"))
              }
              className="border border-[var(--school-primary)]/25 px-3 py-2 text-xs font-bold text-[var(--school-primary)]"
              aria-label={language === "en" ? "Switch to Nepali" : "Switch to English"}
            >
              {language === "en" ? "नेपाली" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center border border-[var(--school-primary)]/25 text-xl text-[var(--school-primary)] transition hover:bg-[#F5F1E8]"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            </button>
          </div>
        </div>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden border-t border-[var(--school-primary)]/10 lg:block">
          <nav
            aria-label={language === "en" ? "Main navigation" : "मुख्य नेभिगेसन"}
            className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-2 px-8 py-3 xl:gap-x-10"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group relative whitespace-nowrap py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#334155] transition hover:text-[var(--school-text-on-light)]"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 left-0 h-px w-0 bg-[var(--school-accent)] transition-all duration-300 group-hover:w-full"
                />
              </a>
            ))}

            {schoolConfig.navigation.admissions && (
              <a
                href="#admissions"
                className="ml-2 inline-flex items-center gap-2 border border-[var(--school-accent)] bg-[var(--school-primary)] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition hover:opacity-90"
              >
                {t.admissions}
                <span aria-hidden="true">↗</span>
              </a>
            )}
          </nav>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label={language === "en" ? "Mobile navigation" : "मोबाइल नेभिगेसन"}
            className="border-t border-[var(--school-primary)]/15 bg-[#FFFEFA] px-5 py-5 shadow-lg lg:hidden"
          >
            <div className="mx-auto max-w-7xl">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-[var(--school-primary)]/10 py-3.5 text-sm font-semibold text-[#334155] transition hover:text-[var(--school-text-on-light)]"
                >
                  {item.label}
                </a>
              ))}

              <a
                href="/admin/login"
                onClick={() => setMenuOpen(false)}
                className="mt-5 flex items-center justify-center gap-2 border border-[var(--school-primary)]/25 bg-[#F5F1E8] px-5 py-3.5 text-sm font-semibold text-[var(--school-primary)]"
              >
                {t.portalLogin}
                <span aria-hidden="true">↗</span>
              </a>

              {schoolConfig.navigation.admissions && (
                <a
                  href="#admissions"
                  onClick={() => setMenuOpen(false)}
                  className="mt-3 flex items-center justify-center gap-2 bg-[var(--school-primary)] px-5 py-3.5 text-sm font-semibold text-white"
                >
                  {t.admissions}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* HERO */}
      <section
        id="home"
        className="relative scroll-mt-20 overflow-hidden bg-[#F5F1E8]"
      >
        <div className="mx-auto grid max-w-7xl lg:min-h-[680px] lg:grid-cols-[1fr_0.95fr]">
          {/* LEFT: INTRODUCTION */}
          <div className="relative flex flex-col justify-center px-6 py-20 sm:px-10 sm:py-24 lg:px-12 lg:py-28">
            <div className="mb-8 flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-12 bg-[var(--school-accent)]" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-light)]">
                {heroEyebrow}
              </span>
            </div>

            <h1 className="max-w-2xl font-serif text-4xl font-bold leading-[1.15] tracking-tight text-[var(--school-primary)] sm:text-5xl lg:text-6xl">
              {heroTitle}
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-[#475569] sm:text-lg">
              {heroDescription}
            </p>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#5B6575]">
              {description}
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#academics"
                className="inline-flex items-center gap-3 bg-[var(--school-primary)] px-7 py-4 text-sm font-semibold text-white transition hover:opacity-90"
              >
                {t.primaryCta}
                <span aria-hidden="true">→</span>
              </a>

              {schoolConfig.navigation.admissions && (
                <a
                  href="#admissions"
                  className="inline-flex items-center gap-3 border border-[var(--school-primary)]/30 px-7 py-4 text-sm font-semibold text-[var(--school-primary)] transition hover:bg-[var(--school-primary)] hover:text-white"
                >
                  {t.secondaryCta}
                  <span aria-hidden="true">↗</span>
                </a>
              )}
            </div>

            {/* SOCIAL ROW - MOBILE AND TABLET */}
            {socialLinks.length > 0 && (
              <div
                role="group"
                aria-label={language === "en" ? "Follow us" : "हामीलाई पछ्याउनुहोस्"}
                className="mt-8 flex flex-wrap items-center gap-3 lg:hidden"
              >
                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="flex h-11 w-11 items-center justify-center border border-[var(--school-primary)]/25 bg-white text-[var(--school-primary)] transition hover:border-[var(--school-accent)] hover:bg-[var(--school-primary)] hover:text-white"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            )}

            {/* STATISTICS */}
            <div className="mt-14 grid grid-cols-3 gap-4 border-t border-[var(--school-primary)]/15 pt-7">
              {statistics.length > 0 ? (
                statistics.slice(0, 3).map((statistic) => (
                  <div key={statistic.id}>
                    <p className="font-serif text-2xl font-bold text-[var(--school-primary)] sm:text-3xl">
                      {statistic.value.toLocaleString()}
                      {statistic.suffix}
                    </p>
                    <p className="mt-2 text-xs leading-5 text-[#5B6575]">
                      {statistic.label[language]}
                    </p>
                  </div>
                ))
              ) : (
                <p className="col-span-3 text-sm leading-6 text-[#5B6575]">
                  {tagline}
                </p>
              )}
            </div>
          </div>

          {/* RIGHT: CAMPUS PHOTOGRAPH */}
          <div className="relative min-h-[380px] overflow-hidden bg-[var(--school-primary)] sm:min-h-[500px] lg:min-h-full">
            {heroImage ? (
              <Image
                src={heroImage}
                alt={schoolName}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-br from-[#294968] to-[#10243A]"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#10243A]/80 via-transparent to-[#10243A]/10"
            />

            {/* SOCIAL RAIL - DESKTOP: vertical, right edge of the photograph */}
            {socialLinks.length > 0 && (
              <div
                role="group"
                aria-label={language === "en" ? "Follow us" : "हामीलाई पछ्याउनुहोस्"}
                className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex"
              >
                {socialLinks.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.label}
                    title={item.label}
                    className="flex h-11 w-11 items-center justify-center border border-[var(--school-text-on-primary)]/60 bg-[#FFFEFA]/10 text-white backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-[var(--school-accent)] hover:bg-[var(--school-accent)] hover:text-[var(--school-primary)]"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-10">
              <div className="max-w-md border-l-2 border-[var(--school-accent)] pl-5">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                  {t.welcomeLabel}
                </p>
                <p className="mt-3 font-serif text-2xl font-semibold leading-snug text-white sm:text-3xl">
                  {schoolName}
                </p>
              </div>
            </div>

            {/* FOUNDING YEAR: shown only when a valid configured year exists */}
            {foundingYear && (
              <div className="absolute right-6 top-6 border border-white/50 bg-[var(--school-primary)]/80 px-5 py-3 text-center backdrop-blur-sm">
                <p className="font-serif text-2xl font-bold text-[var(--school-text-on-primary)]">
                  {foundingYear}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-white">
                  {language === "en" ? "Established" : "स्थापना"}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* FORMAL BOTTOM DIVIDER */}
        <div aria-hidden="true" className="h-1 bg-[var(--school-accent)]" />
      </section>

      {/* VALUES BAND */}
      <section className="border-b border-[var(--school-primary)]/20 bg-[#FFFEFA]">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
          <div className="mb-11 text-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--school-text-on-light)]">
              {language === "en" ? "Our Foundation" : "हाम्रो आधार"}
            </span>

            <h2 className="mt-3 font-serif text-3xl font-bold text-[var(--school-primary)] sm:text-4xl">
              {valuesSectionTitle}
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-[#4B5563] sm:text-base">
              {t.valuesSubtitle}
            </p>

            <div aria-hidden="true" className="mx-auto mt-5 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[var(--school-accent)]" />
              <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              <span className="h-px w-12 bg-[var(--school-accent)]" />
            </div>
          </div>

          <ul className="grid gap-8 md:grid-cols-3 md:gap-0">
            {t.values.map((value, index) => (
              <li
                key={value.title}
                className={`relative px-5 py-5 text-center sm:px-8 ${
                  index !== 0
                    ? "border-t border-[var(--school-accent)]/30 md:border-l md:border-t-0"
                    : ""
                }`}
              >
                <div
                  aria-hidden="true"
                  className="mx-auto flex h-12 w-12 items-center justify-center border border-[var(--school-accent)]/60 font-serif text-lg font-bold text-[var(--school-text-on-light)]"
                >
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div aria-hidden="true" className="mt-5 text-xl text-[var(--school-accent)]">
                  {value.mark}
                </div>

                <h3 className="mt-3 font-serif text-xl font-bold text-[var(--school-primary)]">
                  {value.title}
                </h3>

                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-[#4B5563]">
                  {value.description}
                </p>

                <div aria-hidden="true" className="mx-auto mt-6 h-px w-10 bg-[var(--school-accent)]/70" />
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ABOUT THE SCHOOL */}
      {schoolConfig.navigation.about && (
        <section
          id="about"
          className="scroll-mt-24 border-b border-[var(--school-primary)]/10 bg-[#F5F1E8] py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
            {/* CAMPUS PHOTOGRAPH */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -left-3 -top-3 h-full w-full border border-[var(--school-accent)]/60 sm:-left-5 sm:-top-5"
              />

              <div className="relative min-h-[380px] overflow-hidden bg-[var(--school-primary)] sm:min-h-[500px]">
                {aboutImage ? (
                  <Image
                    src={aboutImage}
                    alt={aboutTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex min-h-[380px] items-center justify-center bg-gradient-to-br from-[#294968] to-[#10243A] sm:min-h-[500px]">
                    <div className="px-8 text-center">
                      <span
                        aria-hidden="true"
                        className="font-serif text-7xl text-[var(--school-text-on-primary)]"
                      >
                        {schoolName.charAt(0)}
                      </span>
                      <p className="mt-4 font-serif text-xl text-white">{schoolName}</p>
                    </div>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#10243A]/90 to-transparent px-7 pb-7 pt-20">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                    {language === "en" ? "Our Institution" : "हाम्रो संस्था"}
                  </p>
                  <p className="mt-2 font-serif text-xl text-white sm:text-2xl">{schoolName}</p>
                </div>
              </div>
            </div>

            {/* SCHOOL INTRODUCTION */}
            <div className="pt-5 lg:pt-0">
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--school-text-on-light)]">
                {aboutEyebrow}
              </span>

              <h2 className="mt-5 font-serif text-3xl font-bold leading-[1.2] text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                {aboutTitle}
              </h2>

              <div aria-hidden="true" className="my-7 flex items-center gap-3">
                <span className="h-px w-12 bg-[var(--school-accent)]" />
                <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              </div>

              <p className="text-base leading-8 text-[#374151]">{aboutDescription}</p>
              <p className="mt-5 text-base leading-8 text-[#4B5563]">{aboutDescription2}</p>

              {/* KEY VALUES */}
              <dl className="mt-8 grid grid-cols-2 gap-5 border-y border-[var(--school-primary)]/15 py-6">
                {t.values.slice(0, 2).map((value) => (
                  <div key={value.title}>
                    <dt className="font-serif text-lg font-bold text-[var(--school-primary)]">
                      {value.title}
                    </dt>
                    <dd className="mt-2 text-xs leading-6 text-[#4B5563]">{value.description}</dd>
                  </div>
                ))}
              </dl>

              <a
                href="#academics"
                className="mt-8 inline-flex items-center gap-3 border-b border-[var(--school-accent)] pb-2 text-sm font-bold text-[var(--school-primary)] transition hover:gap-5"
              >
                {t.aboutCta}
                <Arrow />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ACADEMIC PROGRAMMES */}
      {schoolConfig.navigation.academics && (
        <section
          id="academics"
          className="scroll-mt-24 border-b border-[var(--school-primary)]/10 bg-[#FFFEFA] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            {/* SECTION HEADING */}
            <div className="grid gap-8 border-b border-[var(--school-accent)]/40 pb-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--school-text-on-light)]">
                  {academicsEyebrow}
                </span>

                <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                  {academicsTitle}
                </h2>
              </div>

              <p className="max-w-2xl text-base leading-8 text-[#4B5563] lg:justify-self-end">
                {academicsDescription}
              </p>
            </div>

            {/* PROGRAMME CARDS */}
            <ol className="mt-10 grid gap-6 md:grid-cols-3">
              {t.programs.map((program, index) => (
                <li
                  key={program.title}
                  className="group relative flex flex-col border border-[var(--school-primary)]/15 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-[var(--school-accent)] hover:shadow-xl sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-[var(--school-accent)]/40 pb-5">
                    <span aria-hidden="true" className="font-serif text-4xl font-bold text-[var(--school-accent)]">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      aria-hidden="true"
                      className="h-8 w-8 rotate-45 border border-[var(--school-accent)]/70 transition duration-300 group-hover:bg-[var(--school-primary)] group-hover:border-[var(--school-primary)]"
                    />
                  </div>

                  <div className="mt-7 flex-1">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-light)]">
                      {program.tag}
                    </p>

                    <h3 className="mt-3 font-serif text-2xl font-bold leading-snug text-[var(--school-primary)]">
                      {program.title}
                    </h3>

                    <p className="mt-4 text-sm leading-7 text-[#4B5563]">{program.description}</p>
                  </div>

                  <a
                    href="#admissions"
                    className="mt-8 inline-flex items-center gap-3 border-t border-[var(--school-primary)]/15 pt-5 text-xs font-bold uppercase tracking-[0.12em] text-[var(--school-primary)] transition hover:gap-5 hover:text-[var(--school-text-on-light)]"
                  >
                    {t.learnMore}
                    <Arrow />
                  </a>
                </li>
              ))}
            </ol>

            <div aria-hidden="true" className="mt-12 flex items-center justify-center gap-3">
              <span className="h-px w-16 bg-[var(--school-accent)]/50" />
              <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              <span className="h-px w-16 bg-[var(--school-accent)]/50" />
            </div>
          </div>
        </section>
      )}

      {/* CAMPUS LIFE */}
      {schoolConfig.navigation.campusLife && (
        <section
          id="campus-life"
          className="scroll-mt-24 border-b border-[var(--school-accent)]/30 bg-[#F5F1E8] py-20 sm:py-28"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
            {/* CAMPUS PHOTOGRAPH */}
            <div className="relative">
              <div
                aria-hidden="true"
                className="absolute -left-3 -top-3 h-full w-full border border-[var(--school-accent)]/60 sm:-left-5 sm:-top-5"
              />

              <div className="relative min-h-[380px] overflow-hidden bg-[var(--school-primary)] sm:min-h-[520px]">
                {campusLifeImage ? (
                  <Image
                    src={campusLifeImage}
                    alt={campusLifeTitle}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#294968] to-[#10243A]">
                    <div className="text-center">
                      <span
                        aria-hidden="true"
                        className="font-serif text-7xl text-[var(--school-text-on-primary)]"
                      >
                        {schoolName.charAt(0)}
                      </span>
                      <p className="mt-4 font-serif text-xl text-white">{schoolName}</p>
                    </div>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#10243A]/90 via-transparent to-[#10243A]/10" />

                <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-10">
                  <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-primary)]">
                    {language === "en" ? "Beyond the Classroom" : "कक्षाकोठाभन्दा बाहिर"}
                  </span>

                  <h2 className="mt-4 max-w-lg font-serif text-3xl font-bold leading-tight text-white sm:text-4xl">
                    {campusLifeTitle}
                  </h2>

                  <p className="mt-4 max-w-lg text-sm leading-7 text-white/85">
                    {campusLifeDescription}
                  </p>
                </div>
              </div>
            </div>

            {/* CAMPUS LIFE FEATURES */}
            <div className="relative pt-2 lg:pt-0">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                  {campusLifeEyebrow}
                </p>
              </div>

              <h3 className="mt-5 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                {schoolValues.length > 0 ? valuesSectionTitle : t.valuesTitle}
              </h3>

              {schoolValues.length > 0 ? (
                <ul className="mt-9 divide-y divide-[var(--school-accent)]/30 border-y border-[var(--school-accent)]/30">
                  {schoolValues.map((value, index) => (
                    <li key={value.id} className="flex gap-5 py-6">
                      <span aria-hidden="true" className="shrink-0 font-serif text-3xl font-bold text-[var(--school-accent)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div>
                        <h4 className="font-serif text-xl font-bold text-[var(--school-primary)]">
                          {value.title[language]}
                        </h4>

                        {value.description[language] && (
                          <p className="mt-2 text-sm leading-7 text-[#4B5563]">
                            {value.description[language]}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <ul className="mt-9 divide-y divide-[var(--school-accent)]/30 border-y border-[var(--school-accent)]/30">
                  {t.campusFeatures.map((feature, index) => (
                    <li key={feature} className="flex items-center gap-5 py-6">
                      <span aria-hidden="true" className="shrink-0 font-serif text-3xl font-bold text-[var(--school-accent)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="text-sm font-medium leading-7 text-[#374151]">{feature}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div aria-hidden="true" className="mt-8 flex items-center gap-3">
                <span className="h-px w-12 bg-[var(--school-accent)]" />
                <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* NOTICES */}
      {schoolConfig.navigation.notices && (
        <section
          id="notices"
          className="scroll-mt-24 bg-[#F5F1E8] py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            {/* SECTION HEADING */}
            <div className="grid gap-8 border-b-2 border-[var(--school-primary)] pb-9 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                    {noticesEyebrow}
                  </p>
                </div>

                <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                  {noticesTitle}
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-[#4B5563] sm:text-base">
                  {noticesDescription}
                </p>
              </div>

              <p className="border border-[var(--school-accent)]/50 bg-[#FFFEFA] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-light)]">
                {t.noticeDate}
              </p>
            </div>

            {/* NOTICE LIST */}
            <div className="mt-10">
              {notices.length > 0 ? (
                <ol className="grid gap-5">
                  {notices.map((notice, index) => {
                    const noticeDate = formatDateSafe(
                      `${notice.date}T12:00:00`,
                      DATE_LOCALE_FOR(language),
                      { day: "numeric", month: "short", year: "numeric" }
                    );

                    return (
                      <li
                        key={notice.id}
                        className="group grid overflow-hidden border border-[var(--school-primary)]/15 bg-[#FFFEFA] transition-all duration-300 hover:border-[var(--school-accent)]/70 hover:shadow-[0_12px_35px_rgba(20,43,69,0.07)] sm:grid-cols-[130px_1fr] lg:grid-cols-[155px_1fr]"
                      >
                        {/* DATE PANEL */}
                        <div className="flex items-center gap-5 border-b border-[var(--school-primary)]/10 bg-[var(--school-primary)] px-6 py-5 text-white sm:flex-col sm:items-start sm:justify-center sm:border-b-0 sm:border-r sm:border-[var(--school-accent)]/40 sm:px-7">
                          <span aria-hidden="true" className="font-serif text-4xl font-bold text-[var(--school-text-on-primary)]">
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <div className="sm:border-t sm:border-white/20 sm:pt-4">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                              {notice.category[language]}
                            </p>
                            {noticeDate && (
                              <time
                                dateTime={notice.date}
                                className="mt-2 block text-[11px] font-medium uppercase tracking-wide text-white/85"
                              >
                                {noticeDate}
                              </time>
                            )}
                          </div>
                        </div>

                        {/* NOTICE CONTENT */}
                        <div className="min-w-0 p-6 sm:p-8 lg:p-9">
                          <h3 className="font-serif text-xl font-bold leading-snug text-[var(--school-primary)] transition-colors duration-300 group-hover:text-[var(--school-text-on-light)] sm:text-2xl">
                            {notice.title[language]}
                          </h3>

                          <p className="mt-4 max-w-3xl text-sm leading-7 text-[#4B5563]">
                            {notice.description[language]}
                          </p>

                          {notice.image && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxImage({
                                  src: notice.image!,
                                  alt: notice.title[language],
                                })
                              }
                              aria-label={
                                language === "en"
                                  ? `View full image: ${notice.title.en}`
                                  : `पूरा तस्बिर हेर्नुहोस्: ${notice.title.ne}`
                              }
                              className="relative mt-6 block w-full max-w-2xl cursor-zoom-in overflow-hidden border border-[var(--school-accent)]/40 bg-white p-1 text-left"
                            >
                              <span className="relative block aspect-[16/9]">
                                <Image
                                  src={notice.image}
                                  alt=""
                                  fill
                                  sizes="(max-width: 768px) 100vw, 700px"
                                  className="object-cover transition-transform duration-500 hover:scale-[1.02]"
                                />
                              </span>
                            </button>
                          )}

                          {notice.attachmentUrl && (
                            <a
                              href={notice.attachmentUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-6 inline-flex items-center gap-3 border border-[var(--school-primary)]/25 bg-white px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[var(--school-primary)] transition-colors hover:border-[var(--school-accent)] hover:bg-[var(--school-primary)] hover:text-white"
                            >
                              <span aria-hidden="true">📄</span>
                              {language === "en"
                                ? "View PDF Attachment"
                                : "PDF संलग्नक हेर्नुहोस्"}
                              <span aria-hidden="true">↗</span>
                            </a>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : (
                <div className="border border-[var(--school-primary)]/15 bg-[#FFFEFA] px-6 py-20 text-center">
                  <h3 className="font-serif text-xl font-bold text-[var(--school-primary)]">
                    {language === "en"
                      ? "No published notices yet"
                      : "हाल कुनै प्रकाशित सूचना छैन"}
                  </h3>

                  <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#4B5563]">
                    {language === "en"
                      ? "Please check back for school announcements."
                      : "विद्यालयका नयाँ सूचनाका लागि पुनः हेर्नुहोस्।"}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* GALLERY */}
      <section
        id="gallery"
        className="scroll-mt-24 bg-[#F5F1E8] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* SECTION HEADING */}
          <div className="grid gap-8 border-b-2 border-[var(--school-primary)] pb-9 lg:grid-cols-[1fr_0.7fr] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                  {galleryEyebrow}
                </p>
              </div>

              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                {galleryTitle}
              </h2>
            </div>

            <p className="max-w-xl text-sm leading-8 text-[#4B5563] lg:justify-self-end">
              {galleryDescription}
            </p>
          </div>

          {gallery.length === 0 ? (
            <div className="mt-10 border border-[var(--school-primary)]/15 bg-[#FFFEFA] px-6 py-20 text-center">
              <h3 className="font-serif text-xl font-bold text-[var(--school-primary)]">
                {language === "en"
                  ? "Our gallery is being prepared"
                  : "हाम्रो फोटो ग्यालरी तयार हुँदैछ"}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#4B5563]">{t.gallery.empty}</p>
            </div>
          ) : (
            <div className="mt-10">
              <ul className="grid gap-6 lg:grid-cols-[1.5fr_0.8fr]">
                {/* FEATURED PHOTOGRAPH */}
                {gallery[0] && (
                  <li className="group relative min-h-[320px] overflow-hidden border border-[var(--school-accent)]/50 bg-[#FFFEFA] p-2 sm:min-h-[440px]">
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          src: gallery[0].imageUrl,
                          alt: gallery[0].title[language] || gallery[0].title.en || "School gallery image",
                        })
                      }
                      aria-label={
                        language === "en"
                          ? `View full image: ${gallery[0].title.en}`
                          : `पूरा तस्बिर हेर्नुहोस्: ${gallery[0].title.ne}`
                      }
                      className="relative block h-full min-h-[304px] w-full cursor-zoom-in overflow-hidden bg-[#EAE5D9] text-left sm:min-h-[424px]"
                    >
                      <img
                        src={gallery[0].imageUrl}
                        alt=""
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />

                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/95 via-[var(--school-primary)]/15 to-transparent" />

                      <span className="absolute left-5 top-5 border border-white/60 bg-[var(--school-primary)]/80 px-4 py-2 backdrop-blur-sm sm:left-7 sm:top-7">
                        <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                          {language === "en" ? "Featured Memory" : "विशेष स्मृति"}
                        </span>
                      </span>

                      <span className="absolute bottom-0 left-0 right-0 block p-6 sm:p-9">
                        <span className="mb-3 flex items-center gap-2">
                          <span aria-hidden="true" className="h-px w-8 bg-[var(--school-text-on-primary)]" />
                          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                            {gallery[0].category}
                          </span>
                        </span>

                        <span className="block max-w-2xl font-serif text-2xl font-bold leading-snug text-white sm:text-3xl lg:text-4xl">
                          {gallery[0].title[language] || gallery[0].title.en}
                        </span>

                        {gallery[0].description && (
                          <span className="mt-3 block max-w-xl text-sm leading-7 text-white/90">
                            {gallery[0].description}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                )}

                {/* SUPPORTING PHOTOGRAPHS */}
                <li className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
                  {gallery.slice(1, 3).map((item, index) => (
                    <div
                      key={item.id}
                      className="group relative min-h-[210px] overflow-hidden border border-[var(--school-accent)]/50 bg-[#FFFEFA] p-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            src: item.imageUrl,
                            alt: item.title[language] || item.title.en || "School gallery image",
                          })
                        }
                        aria-label={
                          language === "en"
                            ? `View full image: ${item.title.en}`
                            : `पूरा तस्बिर हेर्नुहोस्: ${item.title.ne}`
                        }
                        className="relative block h-full min-h-[194px] w-full cursor-zoom-in overflow-hidden bg-[#EAE5D9] text-left"
                      >
                        <img
                          src={item.imageUrl}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />

                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/90 via-transparent to-transparent" />

                        <span className="absolute bottom-0 left-0 right-0 block p-5">
                          <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--school-text-on-primary)]">
                            {item.category}
                          </span>
                          <span className="mt-2 block font-serif text-lg font-bold leading-snug text-white">
                            {item.title[language] || item.title.en}
                          </span>
                        </span>

                        <span aria-hidden="true" className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border border-white/60 bg-[var(--school-primary)]/80 font-serif text-xs text-white">
                          {String(index + 2).padStart(2, "0")}
                        </span>
                      </button>
                    </div>
                  ))}
                </li>
              </ul>

              {/* REMAINING PHOTOGRAPHS */}
              {gallery.length > 3 && (
                <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {gallery.slice(3).map((item, index) => (
                    <li
                      key={item.id}
                      className="group relative min-h-[230px] overflow-hidden border border-[var(--school-accent)]/50 bg-[#FFFEFA] p-2"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            src: item.imageUrl,
                            alt: item.title[language] || item.title.en || "School gallery image",
                          })
                        }
                        aria-label={
                          language === "en"
                            ? `View full image: ${item.title.en}`
                            : `पूरा तस्बिर हेर्नुहोस्: ${item.title.ne}`
                        }
                        className="relative block h-full min-h-[214px] w-full cursor-zoom-in overflow-hidden bg-[#EAE5D9] text-left"
                      >
                        <img
                          src={item.imageUrl}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />

                        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/90 via-transparent to-transparent" />

                        <span className="absolute bottom-0 left-0 right-0 block p-5">
                          <span className="block text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--school-text-on-primary)]">
                            {item.category}
                          </span>
                          <span className="mt-2 block font-serif text-lg font-bold text-white">
                            {item.title[language] || item.title.en}
                          </span>
                        </span>

                        <span aria-hidden="true" className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center border border-white/60 bg-[var(--school-primary)]/80 font-serif text-xs text-white">
                          {String(index + 4).padStart(2, "0")}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {gallery.length > 0 && (
            <div aria-hidden="true" className="mt-10 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[var(--school-accent)]/50" />
              <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              <span className="h-px w-12 bg-[var(--school-accent)]/50" />
            </div>
          )}
        </div>
      </section>

      {/* FACULTY */}
      <section
        id="faculty"
        className="scroll-mt-24 bg-[#FFFEFA] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          {/* SECTION HEADING */}
          <div className="grid gap-8 border-b-2 border-[var(--school-primary)] pb-9 lg:grid-cols-[1fr_0.75fr] lg:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                  {facultyEyebrow}
                </p>
              </div>

              <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                {facultyTitle}
              </h2>
            </div>

            <p className="max-w-xl text-sm leading-8 text-[#4B5563] lg:justify-self-end">
              {facultyDescription}
            </p>
          </div>

          {/* FACULTY PROFILES */}
          {faculty.length === 0 ? (
            <div className="mt-10 border border-[var(--school-primary)]/15 bg-[#F5F1E8] px-6 py-20 text-center">
              <h3 className="font-serif text-xl font-bold text-[var(--school-primary)]">
                {language === "en"
                  ? "Meet our faculty"
                  : "हाम्रा शिक्षकहरूसँग परिचित हुनुहोस्"}
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#4B5563]">{t.faculty.empty}</p>
            </div>
          ) : (
            <ul className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {faculty.map((member, index) => (
                <li
                  key={member.id}
                  className="group overflow-hidden border border-[var(--school-accent)]/40 bg-[#F5F1E8] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(20,43,69,0.10)]"
                >
                  {/* PORTRAIT */}
                  <div className="relative p-3 pb-0">
                    <div className="relative h-[340px] overflow-hidden border border-[var(--school-primary)]/15 bg-[#EAE5D9] sm:h-[360px]">
                      {member.photo ? (
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              src: member.photo,
                              alt: member.name[language],
                            })
                          }
                          aria-label={
                            language === "en"
                              ? `View full image: ${member.name.en}`
                              : `पूरा तस्बिर हेर्नुहोस्: ${member.name.ne}`
                          }
                          className="relative block h-full w-full cursor-zoom-in text-left"
                        >
                          <Image
                            src={member.photo}
                            alt=""
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                            sizes="(max-width: 768px) 100vw, 33vw"
                          />
                        </button>
                      ) : (
                        <div
                          aria-hidden="true"
                          className="flex h-full items-center justify-center bg-[#EAE5D9] font-serif text-7xl font-bold text-[var(--school-primary)]/30"
                        >
                          {member.name[language].charAt(0)}
                        </div>
                      )}

                      {/* ORDINAL */}
                      <span
                        aria-hidden="true"
                        className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center border border-[var(--school-accent)] bg-[var(--school-primary)]/90 font-serif text-sm font-bold text-[var(--school-text-on-primary)]"
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  {/* NAMEPLATE */}
                  <div className="relative mx-3 bg-[var(--school-primary)] px-5 py-6 text-center">
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 top-0 h-px w-12 -translate-x-1/2 bg-[var(--school-accent)]"
                    />

                    <h3 className="font-serif text-xl font-bold text-white sm:text-2xl">
                      {member.name[language]}
                    </h3>

                    <p className="mt-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--school-text-on-primary)]">
                      {member.position[language]}
                    </p>
                  </div>

                  {/* ACADEMIC DETAILS */}
                  <div className="px-6 pb-7 pt-5 text-center">
                    {member.qualification && (
                      <p className="text-xs font-semibold tracking-wide text-[var(--school-text-on-light)]">
                        {member.qualification}
                      </p>
                    )}

                    {member.biography && (
                      <p className="mt-4 border-t border-[var(--school-primary)]/10 pt-4 text-sm leading-7 text-[#4B5563]">
                        {member.biography}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* STORIES */}
      {stories.length > 0 && (
        <section id="stories" className="scroll-mt-24 bg-[#FFFEFA] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            {/* SECTION HEADING */}
            <div className="grid gap-8 border-b-2 border-[var(--school-primary)] pb-9 lg:grid-cols-[1fr_0.75fr] lg:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                    {storiesEyebrow}
                  </p>
                </div>

                <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                  {storiesTitle}
                </h2>
              </div>

              <p className="max-w-xl text-sm leading-8 text-[#4B5563] lg:justify-self-end">
                {storiesDescription}
              </p>
            </div>

            {/* STORY CARDS: each card is one link to the video */}
            <ul className="mt-10 grid gap-7 lg:grid-cols-2">
              {stories.map((story, index) => {
                const imageUrl =
                  story.thumbnail || getYouTubeThumbnail(story.videoUrl);
                const featured = index === 0;
                const storyHref = safeHttpsUrl(story.videoUrl);
                const storyTitle = story.title[language];

                const cardInner = (
                  <>
                    <span
                      className={`relative block overflow-hidden bg-[var(--school-primary)] ${
                        featured ? "aspect-video lg:aspect-[21/8]" : "aspect-video"
                      }`}
                    >
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-[var(--school-primary)] font-serif text-6xl text-[var(--school-text-on-primary)]"
                        >
                          ▶
                        </span>
                      )}

                      <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[var(--school-primary)]/85 via-[var(--school-primary)]/10 to-transparent" />

                      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                        <span className="flex h-14 w-14 items-center justify-center border border-white/80 bg-[var(--school-primary)]/75 text-lg text-white shadow-xl backdrop-blur-sm transition-all duration-300 group-hover:scale-110 group-hover:border-[var(--school-accent)] sm:h-16 sm:w-16">
                          ▶
                        </span>
                      </span>

                      <span aria-hidden="true" className="absolute left-5 top-5 flex h-9 w-9 items-center justify-center border border-white/70 bg-[var(--school-primary)]/80 font-serif text-xs font-bold text-[var(--school-text-on-primary)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      {story.category && (
                        <span className="absolute bottom-5 left-5 border border-[var(--school-accent)]/70 bg-[var(--school-primary)]/90 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--school-text-on-primary)]">
                          {story.category}
                        </span>
                      )}
                    </span>

                    <span className="block p-6 sm:p-8">
                      <span className="flex items-center gap-3">
                        <span aria-hidden="true" className="h-px w-8 bg-[var(--school-accent)]" />
                        <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[var(--school-text-on-light)]">
                          {language === "en" ? "School Chronicle" : "विद्यालयका गतिविधिहरू"}
                        </span>
                      </span>

                      <span
                        className={`mt-4 block font-serif font-bold leading-snug text-[var(--school-primary)] ${
                          featured ? "text-2xl sm:text-3xl" : "text-xl"
                        }`}
                      >
                        {storyTitle}
                      </span>

                      {story.description[language] && (
                        <span className="mt-3 block max-w-2xl text-sm leading-7 text-[#4B5563]">
                          {story.description[language]}
                        </span>
                      )}

                      <span className="mt-6 inline-flex items-center gap-3 border border-[var(--school-primary)]/25 bg-[#FFFEFA] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--school-primary)] transition-colors group-hover:border-[var(--school-accent)] group-hover:bg-[var(--school-primary)] group-hover:text-white">
                        {language === "en" ? "Watch Story" : "भिडियो हेर्नुहोस्"}
                        <span aria-hidden="true">↗</span>
                      </span>
                    </span>
                  </>
                );

                return (
                  <li
                    key={story.id}
                    className={`group overflow-hidden border border-[var(--school-accent)]/40 bg-[#F5F1E8] transition-all duration-300 hover:shadow-[0_15px_35px_rgba(20,43,69,0.09)] ${
                      featured ? "lg:col-span-2" : ""
                    }`}
                  >
                    {storyHref ? (
                      <a
                        href={storyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${language === "en" ? "Watch" : "हेर्नुहोस्"}: ${storyTitle}`}
                        className="block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--school-accent)]"
                      >
                        {cardInner}
                      </a>
                    ) : (
                      <div>{cardInner}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <div aria-hidden="true" className="mt-10 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[var(--school-accent)]/50" />
              <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              <span className="h-px w-12 bg-[var(--school-accent)]/50" />
            </div>
          </div>
        </section>
      )}

      {/* EVENTS */}
      {events.length > 0 && (
        <section id="events" className="scroll-mt-24 bg-[#F5F1E8] py-20 sm:py-28">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            {/* SECTION HEADING */}
            <div className="grid gap-8 border-b-2 border-[var(--school-primary)] pb-9 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                    {eventsEyebrow}
                  </p>
                </div>

                <h2 className="mt-5 font-serif text-3xl font-bold leading-tight text-[var(--school-primary)] sm:text-4xl lg:text-5xl">
                  {eventsTitle}
                </h2>

                <p className="mt-4 max-w-xl text-sm leading-7 text-[#4B5563] sm:text-base">
                  {eventsDescription}
                </p>
              </div>
            </div>

            {/* FEATURED EVENT */}
            {events[0] && (() => {
              const event = events[0];
              const startLabel = formatDateSafe(event.startDate, DATE_LOCALE_FOR(language), {
                day: "numeric",
                month: "long",
                year: "numeric",
              });
              const dayNumber = formatDateSafe(event.startDate, DATE_LOCALE_FOR(language), { day: "numeric" });
              const monthShort = formatDateSafe(event.startDate, DATE_LOCALE_FOR(language), { month: "short" });
              const endLabel = formatDateSafe(event.endDate, DATE_LOCALE_FOR(language), {
                day: "numeric",
                month: "long",
                year: "numeric",
              });

              return (
                <article className="mt-10 grid overflow-hidden border border-[var(--school-accent)]/50 bg-[#FFFEFA] lg:grid-cols-[1.15fr_0.85fr]">
                  {/* FEATURED IMAGE */}
                  <div className="relative min-h-[280px] border-b border-[var(--school-accent)]/30 bg-[var(--school-primary)] p-3 lg:min-h-[440px] lg:border-b-0 lg:border-r">
                    {event.image ? (
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            src: event.image,
                            alt: event.title[language],
                          })
                        }
                        aria-label={
                          language === "en"
                            ? `View full image: ${event.title.en}`
                            : `पूरा तस्बिर हेर्नुहोस्: ${event.title.ne}`
                        }
                        className="relative block h-full min-h-[254px] w-full cursor-zoom-in overflow-hidden lg:min-h-[414px]"
                      >
                        <img
                          src={event.image}
                          alt=""
                          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                        />
                      </button>
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex min-h-[254px] h-full items-center justify-center font-serif text-7xl text-[var(--school-text-on-primary)] lg:min-h-[414px]"
                      >
                        ◆
                      </div>
                    )}

                    <span className="absolute left-6 top-6 border border-[var(--school-accent)]/80 bg-[var(--school-primary)]/90 px-4 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                      {language === "en" ? "Featured Event" : "विशेष कार्यक्रम"}
                    </span>
                  </div>

                  {/* FEATURED DETAILS */}
                  <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
                    {startLabel && (
                      <div className="flex items-center gap-5 border-b border-[var(--school-primary)]/10 pb-6">
                        <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center border border-[var(--school-accent)]/70 bg-[#F5F1E8]">
                          <span className="font-serif text-3xl font-bold leading-none text-[var(--school-primary)]">
                            {dayNumber}
                          </span>
                          <span className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[var(--school-text-on-light)]">
                            {monthShort}
                          </span>
                        </div>

                        <div>
                          <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-light)]">
                            {language === "en" ? "Event Date" : "कार्यक्रम मिति"}
                          </p>
                          <time
                            dateTime={event.startDate}
                            className="mt-2 block text-sm font-medium text-[#4B5563]"
                          >
                            {startLabel}
                          </time>
                        </div>
                      </div>
                    )}

                    <h3 className="mt-7 font-serif text-2xl font-bold leading-snug text-[var(--school-primary)] sm:text-3xl">
                      {event.title[language]}
                    </h3>

                    {event.description?.[language] && (
                      <p className="mt-4 text-sm leading-8 text-[#4B5563]">
                        {event.description[language]}
                      </p>
                    )}

                    {event.location && (
                      <p className="mt-6 flex items-start gap-3 border-t border-[var(--school-primary)]/10 pt-5 text-sm text-[#4B5563]">
                        <span aria-hidden="true" className="text-[var(--school-accent)]">◆</span>
                        <span>
                          <span className="block text-[9px] font-bold uppercase tracking-[0.15em] text-[var(--school-text-on-light)]">
                            {language === "en" ? "Venue" : "स्थान"}
                          </span>
                          <span className="mt-1 block">{event.location}</span>
                        </span>
                      </p>
                    )}

                    {endLabel && (
                      <p className="mt-5 border-t border-[var(--school-primary)]/10 pt-5 text-xs text-[#4B5563]">
                        <span className="font-bold text-[var(--school-text-on-light)]">
                          {language === "en" ? "Concludes:" : "समाप्ति:"}
                        </span>{" "}
                        <time dateTime={event.endDate ?? undefined}>{endLabel}</time>
                      </p>
                    )}
                  </div>
                </article>
              );
            })()}

            {/* REMAINING EVENTS */}
            {events.length > 1 && (
              <div className="mt-12">
                <div className="mb-7 flex items-center gap-4">
                  <h3 className="font-serif text-xl font-bold text-[var(--school-primary)]">
                    {language === "en" ? "More School Events" : "अन्य विद्यालय कार्यक्रमहरू"}
                  </h3>
                  <span aria-hidden="true" className="h-px flex-1 bg-[var(--school-accent)]/40" />
                </div>

                <ul className="divide-y divide-[var(--school-primary)]/15 border-y border-[var(--school-primary)]/15">
                  {events.slice(1).map((event) => {
                    const locale = DATE_LOCALE_FOR(language);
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
                        className="group grid gap-6 py-7 transition-colors hover:bg-[#FFFEFA]/60 sm:grid-cols-[90px_1fr] sm:gap-8 sm:px-5 lg:grid-cols-[110px_1fr_auto]"
                      >
                        {/* DATE BLOCK */}
                        {dayNumber ? (
                          <div className="flex h-20 w-20 flex-col items-center justify-center border border-[var(--school-accent)]/60 bg-[#FFFEFA]">
                            <span className="font-serif text-2xl font-bold leading-none text-[var(--school-primary)]">
                              {dayNumber}
                            </span>
                            <span className="mt-2 text-[9px] font-bold uppercase tracking-wider text-[var(--school-text-on-light)]">
                              {monthShort}
                            </span>
                          </div>
                        ) : (
                          <div aria-hidden="true" className="h-20 w-20" />
                        )}

                        {/* DETAILS */}
                        <div className="min-w-0">
                          {startLabel && (
                            <time
                              dateTime={event.startDate}
                              className="block text-[11px] font-medium text-[#4B5563]"
                            >
                              {startLabel}
                            </time>
                          )}

                          <h4 className="mt-2 font-serif text-lg font-bold leading-snug text-[var(--school-primary)] transition-colors group-hover:text-[var(--school-text-on-light)] sm:text-xl">
                            {event.title[language]}
                          </h4>

                          {event.description?.[language] && (
                            <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-7 text-[#4B5563]">
                              {event.description[language]}
                            </p>
                          )}

                          {event.location && (
                            <p className="mt-3 text-xs text-[#4B5563]">
                              <span aria-hidden="true" className="mr-2 text-[var(--school-accent)]">◆</span>
                              {event.location}
                            </p>
                          )}

                          {endLabel && (
                            <p className="mt-2 text-xs text-[#4B5563]">
                              <span className="font-semibold text-[var(--school-text-on-light)]">
                                {language === "en" ? "Concludes:" : "समाप्ति:"}
                              </span>{" "}
                              <time dateTime={event.endDate ?? undefined}>{endLabel}</time>
                            </p>
                          )}
                        </div>

                        {/* OPTIONAL THUMBNAIL */}
                        {event.image && (
                          <button
                            type="button"
                            onClick={() =>
                              setLightboxImage({
                                src: event.image,
                                alt: event.title[language],
                              })
                            }
                            aria-label={
                              language === "en"
                                ? `View full image: ${event.title.en}`
                                : `पूरा तस्बिर हेर्नुहोस्: ${event.title.ne}`
                            }
                            className="relative hidden h-24 w-36 cursor-zoom-in overflow-hidden border border-[var(--school-accent)]/40 bg-[#EAE5D9] lg:block"
                          >
                            <img
                              src={event.image}
                              alt=""
                              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                          </button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}

            <div aria-hidden="true" className="mt-10 flex items-center justify-center gap-3">
              <span className="h-px w-12 bg-[var(--school-accent)]/50" />
              <span className="h-2 w-2 rotate-45 border border-[var(--school-accent)]" />
              <span className="h-px w-12 bg-[var(--school-accent)]/50" />
            </div>
          </div>
        </section>
      )}

      {/* ADMISSIONS */}
      {schoolConfig.navigation.admissions && (
        <section
          id="admissions"
          className="scroll-mt-24 border-t border-[var(--school-accent)]/30 bg-[#F5F1E8] px-5 py-20 sm:py-28"
        >
          <div className="mx-auto max-w-7xl">
            {/* SECTION HEADING */}
            <div className="mb-14 grid gap-8 lg:grid-cols-[1fr_0.65fr] lg:items-end">
              <div className="max-w-3xl">
                <div className="flex items-center gap-3">
                  <span aria-hidden="true" className="h-px w-10 bg-[var(--school-accent)]" />
                  <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[var(--school-text-on-light)]">
                    {admissionsEyebrow}
                  </p>
                </div>

                <h2 className="mt-5 font-serif text-4xl font-bold leading-tight text-[var(--school-primary)] sm:text-5xl lg:text-6xl">
                  {admissionsTitle}
                </h2>

                <p className="mt-6 max-w-2xl text-sm leading-8 text-[#4B5563] sm:text-base">
                  {admissionsDescription}
                </p>
              </div>
            </div>

            {/* ADMISSIONS LAYOUT */}
            <div className="grid border border-[var(--school-accent)]/40 bg-[#FFFEFA] lg:grid-cols-[0.82fr_1.18fr]">
              {/* LEFT: CONTACT PANEL */}
              <div className="relative flex flex-col justify-between overflow-hidden bg-[var(--school-primary)] p-8 text-white sm:p-10 lg:p-12">
                <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
                <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[var(--school-accent)]/30" />

                <div className="relative">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-px w-9 bg-[var(--school-accent)]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-primary)]">
                      {language === "en" ? "Admissions Office" : "भर्ना कार्यालय"}
                    </p>
                  </div>

                  <h3 className="mt-8 max-w-sm font-serif text-3xl font-bold leading-tight sm:text-4xl">
                    {t.contactUs}
                  </h3>

                  <p className="mt-6 max-w-sm text-sm leading-8 text-white/85">
                    {t.admissionDescription}
                  </p>
                </div>

                <div className="relative mt-16">
                  <div className="mb-8 border-t border-white/20 pt-7">
                    <p className="mb-7 text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-primary)]">
                      {language === "en" ? "Get in Touch" : "सम्पर्क गर्नुहोस्"}
                    </p>

                    <dl className="space-y-7">
                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
                          {t.email}
                        </dt>
                        <dd className="mt-2 break-all text-sm font-medium text-white">
                          <a
                            href={`mailto:${schoolConfig.contact.email}`}
                            className="underline-offset-4 hover:underline"
                          >
                            {schoolConfig.contact.email}
                          </a>
                        </dd>
                      </div>

                      <div>
                        <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/75">
                          {t.phone}
                        </dt>
                        <dd className="mt-2 text-sm font-medium text-white">
                          <a
                            href={`tel:${schoolConfig.contact.phone}`}
                            className="underline-offset-4 hover:underline"
                          >
                            {schoolConfig.contact.phone}
                          </a>
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex items-center gap-3 border-t border-white/20 pt-6">
                    <span aria-hidden="true" className="h-px w-8 bg-[var(--school-accent)]" />
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">
                      {schoolName}
                    </span>
                  </div>
                </div>
              </div>

              {/* RIGHT: EXISTING ADMISSION FORM (unchanged component and submission logic) */}
              <div className="p-6 sm:p-10 lg:p-12">
                <div className="mb-9 border-b border-[var(--school-primary)]/10 pb-7">
                  <div className="flex items-center gap-3">
                    <span aria-hidden="true" className="h-px w-8 bg-[var(--school-accent)]" />
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--school-text-on-light)]">
                      {language === "en" ? "Application Form" : "आवेदन फारम"}
                    </p>
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-bold text-[var(--school-primary)] sm:text-3xl">
                    {admissionsFormTitle}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-[#4B5563]">
                    {admissionsFormDescription}
                  </p>
                </div>

                <AdmissionForm language={language} />
              </div>
            </div>

            <div aria-hidden="true" className="mt-10 flex items-center justify-center gap-4">
              <span className="h-px w-16 bg-[var(--school-accent)]/40" />
              <span className="font-serif text-sm text-[var(--school-text-on-light)]">✦</span>
              <span className="h-px w-16 bg-[var(--school-accent)]/40" />
            </div>
          </div>
        </section>
      )}

      {/* MAP: existing component, rendered only when it has a configured embed URL */}
      <SchoolMapSection language={language} />

      {/* FOOTER */}
      <footer className="relative overflow-hidden bg-[var(--school-primary)] text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full border border-[var(--school-accent)]/15" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-12 h-72 w-72 rounded-full border border-[var(--school-accent)]/10" />

        <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-16 lg:px-8 lg:pt-20">
          <div className="grid gap-14 border-b border-white/15 pb-14 lg:grid-cols-[1.3fr_0.7fr_1fr]">
            {/* BRAND */}
            <div>
              <a href="#home" className="inline-flex items-center gap-4">
                {schoolLogo ? (
                  <Image
                    src={schoolLogo}
                    alt={schoolLogoAlt}
                    width={64}
                    height={64}
                    className="h-16 w-16 shrink-0 object-contain"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-16 w-16 shrink-0 items-center justify-center border border-[var(--school-accent)] font-serif text-3xl font-bold text-[var(--school-text-on-primary)]"
                  >
                    {schoolName.charAt(0)}
                  </span>
                )}

                <span className="max-w-xs font-serif text-xl font-bold leading-tight tracking-wide text-white sm:text-2xl">
                  {schoolName}
                </span>
              </a>

              <p className="mt-6 max-w-md text-sm leading-8 text-white/80">
                {schoolConfig.footer.description[language] || t.footerDescription}
              </p>

              <p className="mt-4 max-w-md text-xs leading-7 text-white/65">{description}</p>
            </div>

            {/* QUICK LINKS */}
            <nav aria-label={t.quickLinks}>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-primary)]">
                {language === "en" ? "Explore" : "अन्वेषण"}
              </p>

              <h3 className="mt-3 font-serif text-2xl font-bold text-white">{t.quickLinks}</h3>

              <span aria-hidden="true" className="mt-5 block h-px w-10 bg-[var(--school-accent)]" />

              <ul className="mt-7 space-y-4 text-sm text-white/85">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <a
                      className="group inline-flex items-center gap-3 transition-colors duration-200 hover:text-[var(--school-text-on-primary)]"
                      href={item.href}
                    >
                      <span aria-hidden="true" className="text-[9px] text-[var(--school-accent)] transition-transform duration-200 group-hover:translate-x-1">
                        ◆
                      </span>
                      {item.label}
                    </a>
                  </li>
                ))}

                <li className="border-t border-white/15 pt-5">
                  <a
                    href="/admin/login"
                    className="inline-flex items-center gap-3 font-medium text-white transition-colors hover:text-[var(--school-text-on-primary)]"
                  >
                    <span aria-hidden="true">↗</span>
                    {t.portalLogin}
                  </a>
                </li>
              </ul>
            </nav>

            {/* CONTACT */}
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[var(--school-text-on-primary)]">
                {language === "en" ? "Get in Touch" : "सम्पर्क"}
              </p>

              <h3 className="mt-3 font-serif text-2xl font-bold text-white">{t.contact}</h3>

              <span aria-hidden="true" className="mt-5 block h-px w-10 bg-[var(--school-accent)]" />

              <dl className="mt-7 space-y-7 text-sm">
                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--school-text-on-primary)]">
                    {t.address}
                  </dt>
                  <dd className="mt-3 leading-7 text-white/85">{address}</dd>
                </div>

                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--school-text-on-primary)]">
                    {t.phone}
                  </dt>
                  <dd className="mt-3">
                    <a
                      href={`tel:${schoolConfig.contact.phone}`}
                      className="inline-block text-white/85 transition-colors hover:text-[var(--school-text-on-primary)]"
                    >
                      {schoolConfig.contact.phone}
                    </a>
                  </dd>
                </div>

                <div>
                  <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--school-text-on-primary)]">
                    {t.email}
                  </dt>
                  <dd className="mt-3">
                    <a
                      href={`mailto:${schoolConfig.contact.email}`}
                      className="inline-block break-all text-white/85 transition-colors hover:text-[var(--school-text-on-primary)]"
                    >
                      {schoolConfig.contact.email}
                    </a>
                  </dd>
                </div>
              </dl>

              {/* EXISTING FOOTER SOCIAL COMPONENT (API-driven, unchanged) */}
              <SchoolSocialLinks language={language} />
            </div>
          </div>

          {/* FOOTER BOTTOM */}
          <div className="flex flex-col gap-5 pt-8 text-xs text-white/70 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} {schoolName}. {t.copyright}
            </p>

            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-8 bg-[var(--school-accent)]/70" />
              <p>{t.demoNote}</p>
            </div>
          </div>
        </div>
      </footer>

      {/* SHARED IMAGE LIGHTBOX: notices, events, gallery, faculty */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label={language === "en" ? "Image viewer" : "तस्बिर दर्शक"}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label={language === "en" ? "Close image viewer" : "तस्बिर दर्शक बन्द गर्नुहोस्"}
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-3xl leading-none text-white transition hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <span aria-hidden="true">×</span>
          </button>

          <div
            className="relative h-[85vh] w-full max-w-6xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={lightboxImage.src}
              alt={lightboxImage.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </div>
      )}
    </main>
  );
}
