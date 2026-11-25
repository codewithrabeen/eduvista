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

type Language = "en" | "ne";

// Shape returned by /api/public/school-branding. Matches what
// SchoolSocialLinks.tsx and SchoolMapSection.tsx already read.
type SchoolBranding = {
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  youtubeUrl?: string | null;
  tiktokUrl?: string | null;
  mapEmbedUrl?: string | null;
};

// Accepts only https URLs. Anything else (http, javascript:, malformed) returns null.
function safeHttpsUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

// Reads a location string from a Google Maps embed URL of the form
// https://www.google.com/maps?...&q=<location>&output=embed and returns a standard
// Maps search link. Returns null when no readable location text exists, for example
// a pb= embed token, so the header map link is hidden rather than pointing somewhere wrong.
function getCampusMapLink(embedUrl: string | null | undefined): string | null {
  const safe = safeHttpsUrl(embedUrl);
  if (!safe) return null;
  const url = new URL(safe);
  const allowedHosts = ["google.com", "www.google.com", "maps.google.com"];
  if (!allowedHosts.includes(url.hostname.toLowerCase())) return null;
  if (!url.pathname.startsWith("/maps")) return null;
  const query = url.searchParams.get("q")?.trim();
  if (!query) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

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

export default function PremiumModern() {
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

  const heroImage =
    schoolConfig.hero.image || aboutImage || campusLifeImage;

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

  // Pass 1: derived links and social items. Built only from the branding endpoint
  // and the stored embed URL. Nothing is hardcoded.
  const campusMapLink = getCampusMapLink(branding.mapEmbedUrl);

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
      className="min-h-screen bg-[#FAFAF8] text-[#1C1F1B] antialiased"
      style={
        {
          "--school-primary": schoolConfig.branding.primary,
          "--school-secondary": schoolConfig.branding.secondary,
          "--school-accent": schoolConfig.branding.accent,
          fontFamily:
            schoolConfig.designSettings?.fontFamily === "classic"
              ? 'Georgia, "Times New Roman", serif'
              : schoolConfig.designSettings?.fontFamily === "elegant"
                ? '"Palatino Linotype", "Book Antiqua", Palatino, serif'
                : 'Arial, Helvetica, sans-serif',
        } as import("react").CSSProperties
      }
    >
      {/* ANNOUNCEMENT BAR */}
      <div className="bg-[var(--school-primary)] px-4 py-2.5 text-center text-xs font-medium tracking-wide text-white sm:text-sm">
        <span
          aria-hidden="true"
          className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-[var(--school-accent)] align-middle"
        />
        {t.announcement}
      </div>

      {/* PREMIUM HEADER */}
      <header
        className={`sticky top-0 z-50 border-b transition-all duration-300 ${
          scrolled
            ? "border-black/10 bg-white/95 shadow-md backdrop-blur-lg"
            : "border-black/5 bg-white"
        }`}
      >
        {/* DESKTOP UTILITY BAR */}
        <div className="hidden border-b border-black/5 bg-[#FAFAF8] lg:block">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-8 py-2.5">
            {/* CAMPUS MAP LINK - shown only when a location can be read from the configured map */}
            {campusMapLink ? (
              <a
                href={campusMapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--school-primary)] transition hover:opacity-70"
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {language === "en" ? "Find Our Campus" : "हाम्रो क्याम्पस खोज्नुहोस्"}
                <Arrow diagonal />
              </a>
            ) : (
              <span aria-hidden="true" />
            )}

            <div className="flex items-center gap-5">
              {/* LANGUAGE SELECTOR */}
              <div className="flex items-center gap-2 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setLanguage("en")}
                  className={`transition ${
                    language === "en"
                      ? "font-bold text-[var(--school-primary)]"
                      : "text-[#1C1F1B]/60 hover:text-[var(--school-primary)]"
                  }`}
                  aria-pressed={language === "en"}
                >
                  EN
                </button>

                <span aria-hidden="true" className="text-black/15">|</span>

                <button
                  type="button"
                  onClick={() => setLanguage("ne")}
                  className={`transition ${
                    language === "ne"
                      ? "font-bold text-[var(--school-primary)]"
                      : "text-[#1C1F1B]/60 hover:text-[var(--school-primary)]"
                  }`}
                  aria-pressed={language === "ne"}
                >
                  नेपाली
                </button>
              </div>

              <span aria-hidden="true" className="h-4 w-px bg-black/10" />

              {/* PORTAL LOGIN */}
              <a
                href="/admin/login"
                className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[var(--school-primary)] transition hover:opacity-70"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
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
                <Arrow diagonal />
              </a>
            </div>
          </div>
        </div>

        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8 lg:py-5">
          {/* SCHOOL BRAND */}
          <a href="#home" className="flex min-w-0 items-center gap-3.5">
            {schoolLogo ? (
              <Image
                src={schoolLogo}
                alt={schoolLogoAlt}
                width={52}
                height={52}
                className="h-12 w-12 shrink-0 object-contain sm:h-14 sm:w-14"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--school-primary)] text-xl font-bold text-[var(--school-accent)] sm:h-14 sm:w-14"
              >
                {schoolName.charAt(0)}
              </span>
            )}

            <span className="min-w-0">
              <span className="block truncate text-base font-bold tracking-tight text-[var(--school-primary)] sm:text-lg">
                {schoolName}
              </span>
              <span className="mt-0.5 block truncate text-[11px] tracking-wide text-[#1C1F1B]/60 sm:text-xs">
                {tagline}
              </span>
            </span>
          </a>

          {/* DESKTOP NAVIGATION */}
          <nav
            aria-label={language === "en" ? "Main navigation" : "मुख्य नेभिगेसन"}
            className="hidden items-center gap-6 xl:gap-7 lg:flex"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="group relative whitespace-nowrap py-2 text-[13px] font-semibold text-[#1C1F1B]/70 transition-colors duration-200 hover:text-[var(--school-primary)]"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 h-0.5 w-0 rounded-full bg-[var(--school-accent)] transition-all duration-300 group-hover:w-full"
                />
              </a>
            ))}
          </nav>

          {/* DESKTOP ACTIONS */}
          <div className="hidden items-center gap-3 lg:flex">
            {schoolConfig.navigation.admissions && (
              <a
                href="#admissions"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--school-primary)] px-5 py-3 text-sm font-semibold text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                {t.admissions}
                <Arrow diagonal />
              </a>
            )}
          </div>

          {/* MOBILE ACTIONS */}
          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={() =>
                setLanguage((current) => (current === "en" ? "ne" : "en"))
              }
              className="rounded-full border border-black/10 bg-[#FAFAF8] px-3 py-2 text-xs font-bold text-[var(--school-primary)]"
              aria-label={language === "en" ? "Switch to Nepali" : "Switch to English"}
            >
              {language === "en" ? "नेपाली" : "EN"}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 text-xl text-[var(--school-primary)] transition hover:bg-[#FAFAF8]"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span aria-hidden="true">{menuOpen ? "×" : "☰"}</span>
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <nav
            id="mobile-navigation"
            aria-label={language === "en" ? "Mobile navigation" : "मोबाइल नेभिगेसन"}
            className="border-t border-black/5 bg-white px-5 py-5 shadow-lg lg:hidden"
          >
            <div className="mx-auto max-w-7xl">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-black/5 py-3.5 text-sm font-semibold text-[#1C1F1B]/75 transition hover:text-[var(--school-primary)]"
                >
                  {item.label}
                </a>
              ))}

              {/* PORTAL LOGIN */}
              <a
                href="/admin/login"
                onClick={() => setMenuOpen(false)}
                className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[var(--school-primary)]/20 bg-[var(--school-primary)]/5 px-5 py-3.5 text-sm font-semibold text-[var(--school-primary)] transition hover:bg-[var(--school-primary)]/10"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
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
                <Arrow diagonal />
              </a>

              {/* ADMISSIONS */}
              {schoolConfig.navigation.admissions && (
                <a
                  href="#admissions"
                  onClick={() => setMenuOpen(false)}
                  className="mt-3 flex items-center justify-center gap-2 rounded-full bg-[var(--school-primary)] px-5 py-3.5 text-sm font-semibold text-white"
                >
                  {t.admissions}
                  <Arrow diagonal />
                </a>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* CINEMATIC HERO */}
      <section
        id="home"
        className="relative isolate min-h-[720px] scroll-mt-20 overflow-hidden bg-[#10251B] sm:min-h-[780px] lg:min-h-[850px]"
      >
        {/* Full-screen campus photograph */}
        {heroImage && (
          <Image
            src={heroImage}
            alt={schoolName}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}

        {/* Cinematic overlays */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#07150F]/95 via-[#07150F]/70 to-[#07150F]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#07150F]/85 via-transparent to-[#07150F]/25"
        />

        {!heroImage && (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_35%,#52745B_0%,#1C3B2B_40%,#07150F_100%)]"
          />
        )}

        {/* Decorative details */}
        <div
          aria-hidden="true"
          className="absolute -right-32 top-20 h-[500px] w-[500px] rounded-full border border-white/10"
        />
        <div
          aria-hidden="true"
          className="absolute -right-16 top-36 h-[360px] w-[360px] rounded-full border border-white/10"
        />

        {/* SOCIAL RAIL - DESKTOP: vertical, right edge, vertically centred */}
        {socialLinks.length > 0 && (
          <div
            role="group"
            aria-label={language === "en" ? "Follow us" : "हामीलाई पछ्याउनुहोस्"}
            className="absolute right-6 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex"
          >
            {socialLinks.map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={item.label}
                title={item.label}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white/85 backdrop-blur-sm transition duration-300 hover:-translate-y-0.5 hover:border-[var(--school-accent)] hover:bg-[var(--school-accent)] hover:text-[#17251B] hover:shadow-lg"
              >
                {item.icon}
              </a>
            ))}
          </div>
        )}

        <div className="relative mx-auto flex min-h-[720px] max-w-7xl flex-col justify-center px-5 pb-36 pt-24 sm:min-h-[780px] sm:px-8 sm:pb-40 lg:min-h-[850px] lg:pl-8 lg:pr-24">
          <div className="max-w-4xl">
            {/* Eyebrow */}
            <div className="mb-8 flex items-center gap-4">
              <span aria-hidden="true" className="h-px w-12 bg-[var(--school-accent)]" />
              <span className="text-xs font-semibold uppercase tracking-[0.28em] text-[var(--school-accent)] sm:text-sm">
                {heroEyebrow}
              </span>
            </div>

            {/* Main headline */}
            <h1 className="max-w-4xl text-5xl font-semibold leading-[1.08] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl lg:text-[5.8rem]">
              {heroTitle}
            </h1>

            {/* Description */}
            <p className="mt-8 max-w-2xl text-base leading-8 text-white/80 sm:text-lg sm:leading-9">
              {heroDescription}
            </p>

            <p className="mt-3 max-w-xl text-sm leading-7 text-white/60">
              {description}
            </p>

            {/* Actions */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <a
                href="#academics"
                className="group inline-flex items-center gap-4 bg-[var(--school-accent)] px-7 py-4 text-sm font-bold text-[#17251B] transition duration-300 hover:-translate-y-1 hover:bg-white"
              >
                {t.primaryCta}
                <span
                  aria-hidden="true"
                  className="text-lg transition-transform duration-300 group-hover:translate-x-1"
                >
                  ↗
                </span>
              </a>

              {schoolConfig.navigation.admissions && (
                <a
                  href="#admissions"
                  className="group inline-flex items-center gap-3 border border-white/35 px-7 py-4 text-sm font-semibold text-white backdrop-blur-sm transition duration-300 hover:border-white hover:bg-white/10"
                >
                  {t.secondaryCta}
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  >
                    →
                  </span>
                </a>
              )}
            </div>

            {/* SOCIAL ROW - MOBILE AND TABLET: horizontal, below the actions */}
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
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-white/5 text-white/85 backdrop-blur-sm transition duration-300 hover:border-[var(--school-accent)] hover:bg-[var(--school-accent)] hover:text-[#17251B]"
                  >
                    {item.icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Bottom information strip */}
          <div className="absolute bottom-0 left-5 right-5 border-t border-white/20 py-6 sm:left-8 sm:right-8 sm:py-7 lg:left-8 lg:right-8">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center sm:gap-7">
              <div className="max-w-xs">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-[var(--school-accent)]">
                  {t.welcomeLabel}
                </p>
                {/* Tagline is already shown in the header; repeat it here only on larger screens */}
                <p className="mt-2 hidden text-sm font-medium text-white/85 sm:block">
                  {tagline}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 sm:gap-10">
                {statistics.slice(0, 3).map((statistic) => (
                  <div key={statistic.id}>
                    <p className="text-xl font-semibold tracking-tight text-white sm:text-3xl">
                      {statistic.value.toLocaleString()}
                      {statistic.suffix}
                    </p>
                    <p className="mt-1 text-[10px] leading-4 text-white/65 sm:max-w-28 sm:text-xs">
                      {statistic.label[language]}
                    </p>
                  </div>
                ))}

                {statistics.length === 0 && (
                  <p className="col-span-3 max-w-xs text-xs leading-6 text-white/65">
                    {language === "en"
                      ? "A community built around learning, growth, and opportunity."
                      : "सिकाइ, विकास र अवसरमा आधारित हाम्रो विद्यालय समुदाय।"}
                  </p>
                )}
              </div>

              <a
                href="#about"
                className="hidden items-center gap-3 text-xs font-semibold uppercase tracking-widest text-white/75 transition hover:text-white lg:flex"
              >
                {t.discover}
                <span aria-hidden="true" className="text-lg">↓</span>
              </a>
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}