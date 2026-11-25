"use client";

import Image from "next/image";
import { BellRing, MapPin } from "lucide-react";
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

function safeHttpsUrl(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function safeGoogleMapsLink(value: string | null | undefined) {
  const href = safeHttpsUrl(value);
  if (!href) return null;
  const url = new URL(href);
  const allowedHosts = ["google.com", "www.google.com", "maps.google.com"];
  return allowedHosts.includes(url.hostname.toLowerCase()) &&
    url.pathname.startsWith("/maps")
    ? href
    : null;
}

export default function ModernVibrant() {
  const [language, setLanguage] = useState<Language>("en");
  const [schoolConfig, setSchoolConfig] =
  useState<SchoolConfig>(defaultSchoolConfig);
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

const heroEyebrow =
  schoolConfig.hero.eyebrow[language] || t.heroEyebrow;

const heroTitle =
  schoolConfig.hero.title[language] || t.heroTitle;

  const heroDescription =
  schoolConfig.hero.description[language] || t.heroDescription;

  const aboutEyebrow =
  schoolConfig.about.eyebrow[language] || t.welcomeLabel;

const aboutTitle =
  schoolConfig.about.title[language] || t.aboutTitle;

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
  schoolConfig.academics.description[language] ||
  t.academicsDescription;

  const campusLifeEyebrow =
  schoolConfig.campusLife.eyebrow[language] || t.campusLabel;

const campusLifeTitle =
  schoolConfig.campusLife.title[language] || t.campusTitle;

const campusLifeDescription =
  schoolConfig.campusLife.description[language] ||
  t.campusDescription;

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
  schoolConfig.noticesSection.description[language] ||
  t.noticesDescription;

const galleryEyebrow =
  schoolConfig.gallerySection.eyebrow[language] || "Our Gallery";

const galleryTitle =
  schoolConfig.gallerySection.title[language] || "Life, learning, and memories";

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
  schoolConfig.storiesSection.eyebrow[language] ||
  "Our Stories";

const storiesTitle =
  schoolConfig.storiesSection.title[language] ||
  "Every student has a story";

const storiesDescription =
  schoolConfig.storiesSection.description[language] ||
  "Discover the experiences and achievements of our school community.";

  const eventsEyebrow =
  schoolConfig.eventsSection.eyebrow[language] ||
  "School Events";

const eventsTitle =
  schoolConfig.eventsSection.title[language] ||
  "Upcoming events and activities";

const eventsDescription =
  schoolConfig.eventsSection.description[language] ||
  "Discover what's happening in our school community.";

  const admissionsEyebrow =
  schoolConfig.admissionsSection.eyebrow[language] ||
  "Start your journey";

const admissionsTitle =
  schoolConfig.admissionsSection.title[language] ||
  "Give your child a brighter future";

const admissionsDescription =
  schoolConfig.admissionsSection.description[language] ||
  "Take the first step towards quality education. Contact us or submit an admission inquiry today.";

const admissionsFormTitle =
  schoolConfig.admissionsSection.formTitle[language] ||
  "Admission inquiry";

const admissionsFormDescription =
  schoolConfig.admissionsSection.formDescription[language] ||
  "Fill in the details below and our team will contact you.";

const admissionsButtonText =
  schoolConfig.admissionsSection.buttonText[language] ||
  "Submit inquiry";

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
    { label: t.notices, href: "#notices", show: schoolConfig.navigation.notices },
  ].filter((item) => item.show);

  const campusMapHref = safeGoogleMapsLink(schoolConfig.mapEmbedUrl);

  const heroSocialCandidates = [
    { label: "Facebook", href: safeHttpsUrl(schoolConfig.social?.facebook), icon: <FaFacebookF className="h-4 w-4" aria-hidden="true" /> },
    { label: "Instagram", href: safeHttpsUrl(schoolConfig.social?.instagram), icon: <FaInstagram className="h-4 w-4" aria-hidden="true" /> },
    { label: "YouTube", href: safeHttpsUrl(schoolConfig.social?.youtube), icon: <FaYoutube className="h-4 w-4" aria-hidden="true" /> },
    { label: "TikTok", href: safeHttpsUrl(schoolConfig.social?.tiktok), icon: <FaTiktok className="h-4 w-4" aria-hidden="true" /> },
  ];

  // Keep only platforms with a valid https URL. Narrowing happens inside
  // flatMap, so href is a plain string for the anchor below.
  const heroSocialLinks = heroSocialCandidates.flatMap((item) =>
    item.href ? [{ ...item, href: item.href }] : []
  );

  const heroSocialItems = heroSocialLinks.map((item) => (
    <a
      key={item.label}
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={item.label}
      title={item.label}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--school-primary)]/15 bg-white text-[var(--school-primary)] shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--school-primary)] hover:text-white hover:shadow-lg"
    >
      {item.icon}
    </a>
  ));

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
<div className="relative overflow-hidden bg-[var(--school-primary)] px-4 py-3 text-white">
  <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-white/10" />
  <div className="pointer-events-none absolute -right-2 -top-8 h-20 w-20 rounded-full border border-white/15" />

  <div className="relative mx-auto flex max-w-7xl items-center justify-center gap-3 text-center">
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--school-accent)] text-xs font-black text-[var(--school-primary)]">
      !
    </span>

    <p className="text-xs font-semibold leading-relaxed tracking-wide text-white sm:text-sm">
  {t.announcement}
</p>

    <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--school-accent)] sm:block" />
  </div>
</div>



{/* MODERN & VIBRANT HEADER */}
<header className="sticky top-0 z-50 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.06)]">
  {/* DESKTOP UTILITY BAR */}
  <div className="hidden bg-[var(--school-primary)] text-white lg:block">
    <div className="mx-auto flex max-w-7xl items-center justify-between px-8 py-2">
      <div className="flex min-w-0 items-center gap-5">
        <p className="truncate text-xs font-medium tracking-wide text-white/90">
          {schoolConfig.contact.address[language] || t.address}: {address}
        </p>

        {campusMapHref && (
          <a
            href={campusMapHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white transition hover:bg-[var(--school-accent)] hover:text-[var(--school-primary)]"
          >
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {language === "en" ? "Find Our Campus" : "हाम्रो क्याम्पस खोज्नुहोस्"}
          </a>
        )}
      </div>

      <div className="flex items-center gap-5 text-xs font-semibold">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLanguage("en")}
            className={language === "en" ? "text-[var(--school-accent)]" : "text-white/70 hover:text-white"}
            aria-pressed={language === "en"}
          >
            ENG
          </button>
          <span className="text-white/40">|</span>
          <button
            onClick={() => setLanguage("ne")}
            className={language === "ne" ? "text-[var(--school-accent)]" : "text-white/70 hover:text-white"}
            aria-pressed={language === "ne"}
          >
            नेपाली
          </button>
        </div>

        <span className="h-4 w-px bg-white/25" />

        <a
          href="/admin/login"
          className="transition hover:text-[var(--school-accent)]"
        >
          {t.portalLogin} <Arrow diagonal />
        </a>
      </div>
    </div>
  </div>

  {/* MAIN HEADER */}
  <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
    {/* SCHOOL BRAND */}
    <a href="#home" className="flex min-w-0 items-center gap-3">
      {schoolLogo ? (
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--school-primary)]/5 p-1.5 sm:h-14 sm:w-14">
          <Image
            src={schoolLogo}
            alt={schoolLogoAlt}
            width={52}
            height={52}
            className="h-full w-full object-contain"
          />
        </div>
      ) : (
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--school-primary)] text-2xl font-black text-[var(--school-accent)] sm:h-14 sm:w-14">
          {schoolName.charAt(0)}
        </span>
      )}

      <span className="min-w-0">
        <span className="block truncate text-base font-extrabold tracking-tight text-[var(--school-primary)] sm:text-xl">
          {schoolName}
        </span>
        <span className="mt-0.5 block truncate text-[10px] font-medium tracking-wide text-slate-500 sm:text-xs">
          {tagline}
        </span>
      </span>
    </a>

    {/* DESKTOP NAVIGATION */}
    <nav className="hidden items-center gap-1 rounded-full bg-slate-50 p-1.5 lg:flex">
      {navItems.map((item) => (
        <a
          key={item.href}
          href={item.href}
          className="whitespace-nowrap rounded-full px-3 py-2 text-xs font-bold text-slate-600 transition-all duration-200 hover:bg-white hover:text-[var(--school-primary)] hover:shadow-sm xl:px-4 xl:text-sm"
        >
          {item.label}
        </a>
      ))}
    </nav>

    {/* DESKTOP ADMISSIONS */}
    {schoolConfig.navigation.admissions && (
      <a
        href="#admissions"
        className="hidden shrink-0 items-center gap-2 rounded-full bg-[var(--school-accent)] px-5 py-3 text-sm font-extrabold text-[var(--school-primary)] shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg lg:inline-flex"
      >
        {t.admissions}
        
      </a>
    )}

    {/* MOBILE ACTIONS */}
    <div className="flex shrink-0 items-center gap-2 lg:hidden">
      <button
        onClick={() =>
          setLanguage((current) => (current === "en" ? "ne" : "en"))
        }
        className="rounded-full bg-[var(--school-primary)]/5 px-3 py-2 text-xs font-bold text-[var(--school-primary)]"
        aria-label="Change language"
      >
        {language === "en" ? "नेपाली" : "ENG"}
      </button>

      <button
        onClick={() => setMenuOpen((open) => !open)}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--school-primary)] text-xl font-bold text-white transition hover:opacity-85"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
      >
        {menuOpen ? "×" : "☰"}
      </button>
    </div>
  </div>

  {/* MOBILE NAVIGATION */}
  {menuOpen && (
    <nav className="border-t border-slate-100 bg-white px-5 py-5 shadow-lg lg:hidden">
      <div className="mx-auto max-w-7xl">
        {navItems.map((item, index) => (
          <a
            key={item.href}
            href={item.href}
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 border-b border-slate-100 py-3.5 text-sm font-bold text-slate-700 transition hover:text-[var(--school-primary)]"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--school-primary)]/5 text-[10px] font-extrabold text-[var(--school-primary)]">
              {String(index + 1).padStart(2, "0")}
            </span>
            {item.label}
          </a>
        ))}

        <a
          href="/admin/login"
          onClick={() => setMenuOpen(false)}
          className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[var(--school-primary)]/15 py-3.5 text-sm font-bold text-[var(--school-primary)]"
        >
          {t.portalLogin}
          <Arrow diagonal />
        </a>

        {schoolConfig.navigation.admissions && (
          <a
            href="#admissions"
            onClick={() => setMenuOpen(false)}
            className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[var(--school-accent)] py-3.5 text-sm font-extrabold text-[var(--school-primary)]"
          >
            {t.admissions}
            <Arrow diagonal />
          </a>
        )}
      </div>
    </nav>
  )}
</header>



   

{/* MODERN & VIBRANT HERO */}
<section
  id="home"
  className="relative scroll-mt-20 overflow-hidden bg-[#FFF9ED] py-16 sm:py-20 lg:py-24"
>
  {/* DECORATIVE BACKGROUND */}
  <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-[var(--school-accent)]/15 blur-2xl" />
  <div className="pointer-events-none absolute right-0 top-0 h-96 w-96 rounded-full bg-[var(--school-primary)]/5 blur-3xl" />
  <div className="pointer-events-none absolute bottom-10 left-[45%] h-16 w-16 rotate-12 rounded-2xl bg-orange-300/30" />

  {/* SOCIAL RAIL - DESKTOP (vertical, right edge) */}
  {heroSocialItems.length > 0 && (
    <div className="absolute right-5 top-1/2 z-20 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
      {heroSocialItems}
    </div>
  )}

  <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pl-8 lg:pr-24">
    {/* LEFT: HERO CONTENT */}
    <div className="relative z-10">
      <div className="inline-flex items-center gap-2 rounded-full border border-[var(--school-primary)]/10 bg-white px-4 py-2 shadow-sm">
        <span className="h-2.5 w-2.5 rounded-full bg-[var(--school-accent)]" />
        <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--school-primary)] sm:text-xs">
          {heroEyebrow}
        </span>
      </div>

      <h1 className="mt-7 max-w-2xl text-5xl font-black leading-[1.08] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
        {heroTitle}
        <span className="ml-2 inline-block text-[var(--school-primary)]">
          ✦
        </span>
      </h1>

      <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg sm:leading-9">
        {heroDescription}
      </p>

      <p className="mt-3 max-w-lg text-sm leading-7 text-slate-500">
        {description}
      </p>

      {/* ACTION BUTTONS */}
      <div className="mt-9 flex flex-wrap items-center gap-4">
        <a
          href="#academics"
          className="group inline-flex items-center gap-3 rounded-full bg-[var(--school-primary)] px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-[var(--school-primary)]/20 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          {t.primaryCta}
          <span className="text-lg transition-transform group-hover:translate-x-1">
            →
          </span>
        </a>

        {schoolConfig.navigation.admissions && (
          <a
            href="#admissions"
            className="inline-flex items-center gap-3 rounded-full border-2 border-[var(--school-primary)]/15 bg-white px-7 py-4 text-sm font-bold text-[var(--school-primary)] transition duration-300 hover:border-[var(--school-primary)] hover:bg-[var(--school-primary)]/5"
          >
            {t.secondaryCta}
            <span className="text-lg">↗</span>
          </a>
        )}
      </div>

      {/* SOCIAL ROW - MOBILE / TABLET */}
      {heroSocialItems.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center gap-2.5 lg:hidden">
          {heroSocialItems}
        </div>
      )}

      {/* WELCOME MESSAGE */}
      <div className="mt-12 flex items-center gap-3">
        <div className="flex -space-x-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFF9ED] bg-orange-200 text-sm">✦</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFF9ED] bg-yellow-200 text-sm">★</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#FFF9ED] bg-green-200 text-sm">♥</span>
        </div>
        <div>
          <p className="text-xs font-extrabold text-slate-800">
            {t.welcomeLabel}
          </p>
          <p className="mt-0.5 text-xs text-slate-500">
            {tagline}
          </p>
        </div>
      </div>
    </div>

    {/* RIGHT: CAMPUS IMAGE */}
    <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
      {/* BACKGROUND SHAPES */}
      <div className="absolute -right-4 -top-5 h-28 w-28 rounded-[2rem] bg-[var(--school-accent)] sm:-right-7 sm:-top-7 sm:h-36 sm:w-36" />
      <div className="absolute -bottom-5 -left-5 h-32 w-32 rounded-full bg-[var(--school-primary)]/15 sm:-bottom-8 sm:-left-8 sm:h-40 sm:w-40" />

      {/* IMAGE FRAME */}
      <div className="relative aspect-[4/4.2] overflow-hidden rounded-[2rem] border-[7px] border-white bg-slate-100 shadow-2xl shadow-slate-900/10 sm:rounded-[2.5rem] sm:border-[10px]">
        {heroImage ? (
          <Image
            src={heroImage}
            alt={schoolName}
            fill
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[var(--school-primary)]/10">
            <span className="text-7xl font-black text-[var(--school-primary)]">
              {schoolName.charAt(0)}
            </span>
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-6 pt-20">
          <p className="text-xs font-bold uppercase tracking-widest text-white/80">
            {schoolName}
          </p>
          <p className="mt-2 text-lg font-extrabold text-white sm:text-xl">
            {tagline}
          </p>
        </div>
      </div>

      {/* FLOATING STATISTIC */}
      {statistics.length > 0 && (
        <div className="absolute -left-4 top-10 max-w-[155px] rounded-2xl bg-white p-4 shadow-xl sm:-left-10 sm:top-16 sm:max-w-[180px] sm:p-5">
          <p className="text-3xl font-black text-[var(--school-primary)]">
            {statistics[0].value.toLocaleString()}
            {statistics[0].suffix}
          </p>
          <p className="mt-1 text-xs font-semibold leading-5 text-slate-500">
            {statistics[0].label[language]}
          </p>
        </div>
      )}

      {/* DECORATIVE BADGE */}
      <div className="absolute -bottom-5 right-4 flex h-20 w-20 rotate-6 flex-col items-center justify-center rounded-2xl bg-[var(--school-accent)] text-center shadow-lg sm:right-8 sm:h-24 sm:w-24">
        <span className="text-2xl font-black text-[var(--school-primary)]">★</span>
        <span className="text-[9px] font-extrabold uppercase tracking-wide text-[var(--school-primary)]">
          {language === "en" ? "Learn & Grow" : "सिकौं र बढौं"}
        </span>
      </div>
    </div>
  </div>

  {/* STATISTICS STRIP */}
  {statistics.length > 1 && (
    <div className="relative mx-auto mt-20 max-w-7xl px-5 sm:px-8 lg:px-8">
      <div className="grid grid-cols-2 gap-4 rounded-3xl bg-white p-6 shadow-[0_10px_40px_rgba(0,0,0,0.05)] sm:grid-cols-3 sm:gap-6 lg:grid-cols-4 lg:p-8">
        {statistics.slice(0, 4).map((statistic, index) => (
          <div
            key={statistic.id}
            className={`px-3 py-3 ${
              index > 1 ? "border-t border-slate-100 sm:border-t-0" : ""
            } ${
              index % 2 === 1 ? "border-l border-slate-100" : ""
            } ${
              index > 1 ? "lg:border-l lg:border-slate-100" : ""
            }`}
          >
            <p className="text-3xl font-black tracking-tight text-[var(--school-primary)] sm:text-4xl">
              {statistic.value.toLocaleString()}
              {statistic.suffix}
            </p>
            <p className="mt-2 text-xs font-semibold leading-5 text-slate-500 sm:text-sm">
              {statistic.label[language]}
            </p>
          </div>
        ))}
      </div>
    </div>
  )}
</section>





{/* VALUES - WHAT MAKES US SPECIAL */}
<section className="relative bg-white py-16 sm:py-20">
  <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
    <div className="mb-10 text-center">
      <span className="inline-flex items-center gap-2 rounded-full bg-[var(--school-accent)]/20 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--school-primary)] sm:text-xs">
        <span className="h-2 w-2 rounded-full bg-[var(--school-primary)]" />
        {language === "en" ? "Our Promise" : "हाम्रो प्रतिबद्धता"}
      </span>

      <h2 className="mt-5 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
        {language === "en" ? "What Makes Us Special" : "हामीलाई विशेष बनाउने कुराहरू"}
      </h2>

      <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
        {language === "en"
          ? "A learning environment where every student is encouraged to discover, grow, and shine."
          : "हरेक विद्यार्थीलाई नयाँ कुरा सिक्न, विकास गर्न र चम्किन प्रोत्साहित गर्ने वातावरण।"}
      </p>
    </div>

    <div className="grid gap-5 sm:grid-cols-3">
      {t.values.map((value, index) => {
        const cardStyles = [
          {
            background: "bg-orange-50",
            icon: "bg-orange-100 text-orange-600",
            number: "text-orange-300",
          },
          {
            background: "bg-emerald-50",
            icon: "bg-emerald-100 text-emerald-700",
            number: "text-emerald-300",
          },
          {
            background: "bg-sky-50",
            icon: "bg-sky-100 text-sky-700",
            number: "text-sky-300",
          },
        ];

        const style = cardStyles[index % cardStyles.length];

        return (
          <article
            key={value.title}
            className={`group relative overflow-hidden rounded-3xl ${style.background} p-7 transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-8`}
          >
            <span className={`absolute right-5 top-3 text-6xl font-black opacity-50 ${style.number}`}>
              0{index + 1}
            </span>

            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl shadow-sm transition duration-300 group-hover:rotate-6 group-hover:scale-110 ${style.icon}`}>
              {value.mark}
            </div>

            <h3 className="relative mt-7 text-xl font-extrabold text-slate-900">
              {value.title}
            </h3>

            <p className="relative mt-3 text-sm leading-7 text-slate-600">
              {value.description}
            </p>

            <div className="mt-7 h-1.5 w-12 rounded-full bg-[var(--school-primary)]/25 transition-all duration-300 group-hover:w-20 group-hover:bg-[var(--school-primary)]" />
          </article>
        );
      })}
    </div>
  </div>
</section>



 
{/* ABOUT - OUR SCHOOL STORY */}
{schoolConfig.navigation.about && (
  <section id="about" className="relative scroll-mt-24 overflow-hidden bg-[#FFF9ED] py-20 sm:py-28">
    <div className="pointer-events-none absolute -right-24 top-10 h-80 w-80 rounded-full bg-orange-200/30 blur-3xl" />

    <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:px-8">
      {/* LEFT: IMAGE COMPOSITION */}
      <div className="relative mx-auto w-full max-w-xl">
        <div className="absolute -left-5 -top-5 h-28 w-28 rounded-[2rem] bg-[var(--school-accent)] sm:-left-7 sm:-top-7 sm:h-36 sm:w-36" />

        <div className="relative aspect-[5/4] overflow-hidden rounded-[2rem] border-[8px] border-white bg-[var(--school-primary)]/10 shadow-xl sm:rounded-[2.5rem] sm:border-[10px]">
          {aboutImage ? (
            <Image
              src={aboutImage}
              alt={aboutTitle}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-[var(--school-primary)]/10">
              <span className="text-8xl font-black text-[var(--school-primary)]">
                {schoolName.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* FLOATING SCHOOL MESSAGE */}
        <div className="absolute -bottom-8 right-3 max-w-[230px] rounded-2xl bg-white p-5 shadow-xl sm:-right-6 sm:max-w-[260px] sm:p-6">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--school-accent)]/30 text-xl text-[var(--school-primary)]">
            ✦
          </span>
          <p className="mt-3 text-sm font-extrabold leading-6 text-slate-800">
            {language === "en"
              ? "A place to learn, explore and become your best."
              : "सिक्न, खोज्न र उत्कृष्ट बन्ने एउटा ठाउँ।"}
          </p>
        </div>

        <div className="absolute -bottom-8 -left-3 -z-10 h-28 w-28 rounded-full bg-[var(--school-primary)]/10 sm:-left-8" />
      </div>

      {/* RIGHT: SCHOOL STORY */}
      <div className="pt-8 lg:pt-0">
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--school-primary)]/10 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[var(--school-primary)] sm:text-xs">
          <span className="h-2 w-2 rounded-full bg-[var(--school-primary)]" />
          {aboutEyebrow}
        </span>

        <h2 className="mt-6 max-w-xl text-4xl font-black leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
          {aboutTitle}
        </h2>

        <div className="mt-6 h-1.5 w-20 rounded-full bg-[var(--school-accent)]" />

        <p className="mt-7 text-base leading-8 text-slate-600">
          {aboutDescription}
        </p>

        <p className="mt-4 text-base leading-8 text-slate-600">
          {aboutDescription2}
        </p>

        {/* SCHOOL VALUES */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {t.values.slice(0, 2).map((value, index) => (
            <div key={value.title} className="flex items-start gap-3 rounded-2xl bg-white p-4 shadow-sm">
              <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
                index === 0
                  ? "bg-orange-100 text-orange-600"
                  : "bg-emerald-100 text-emerald-700"
              }`}>
                {value.mark}
              </span>

              <div>
                <h3 className="text-sm font-extrabold text-slate-800">
                  {value.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {value.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        <a
          href="#academics"
          className="group mt-9 inline-flex items-center gap-3 rounded-full bg-[var(--school-primary)] px-7 py-4 text-sm font-extrabold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          {t.aboutCta}
          <span className="text-lg transition-transform group-hover:translate-x-1">
            →
          </span>
        </a>
      </div>
    </div>
  </section>
)}



{/* ACADEMICS - LEARNING PATHWAYS */}
{schoolConfig.navigation.academics && (
  <section id="academics" className="relative scroll-mt-24 overflow-hidden bg-white py-20 sm:py-28">
    <div className="pointer-events-none absolute -left-32 top-20 h-80 w-80 rounded-full bg-sky-100/60 blur-3xl" />
    <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-orange-100/60 blur-3xl" />

    <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
      {/* SECTION INTRO */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-orange-700">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            {academicsEyebrow}
          </span>

          <h2 className="mt-6 text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
            {academicsTitle}
          </h2>

          <p className="mt-5 max-w-xl text-base leading-8 text-slate-500">
            {academicsDescription}
          </p>
        </div>

        <div className="hidden rounded-3xl bg-[var(--school-primary)] px-7 py-6 text-white sm:block">
          <span className="text-3xl font-black">
            {String(t.programs.length).padStart(2, "0")}
          </span>
          <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-white/75">
            {language === "en" ? "Learning pathways" : "शैक्षिक तहहरू"}
          </p>
        </div>
      </div>

      {/* PROGRAMME CARDS */}
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {t.programs.map((program, index) => {
          const styles = [
            {
              card: "bg-orange-50",
              badge: "bg-orange-200 text-orange-800",
              tag: "text-orange-700",
              decoration: "bg-orange-200/60",
            },
            {
              card: "bg-emerald-50",
              badge: "bg-emerald-200 text-emerald-800",
              tag: "text-emerald-700",
              decoration: "bg-emerald-200/60",
            },
            {
              card: "bg-sky-50",
              badge: "bg-sky-200 text-sky-800",
              tag: "text-sky-700",
              decoration: "bg-sky-200/60",
            },
          ][index % 3];

          return (
            <article
              key={program.title}
              className={`group relative flex min-h-[340px] flex-col overflow-hidden rounded-[2rem] p-7 transition duration-300 hover:-translate-y-2 hover:shadow-xl sm:p-8 ${styles.card}`}
            >
              <div className={`pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full ${styles.decoration}`} />

              <div className="relative flex items-center justify-between">
                <span className={`flex h-16 w-16 items-center justify-center rounded-2xl text-xl font-black ${styles.badge}`}>
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="text-4xl font-black text-slate-900/10 transition duration-300 group-hover:rotate-12 group-hover:scale-110">
                  ✳
                </span>
              </div>

              <div className="relative mt-10">
                <p className={`text-xs font-extrabold uppercase tracking-[0.16em] ${styles.tag}`}>
                  {program.tag}
                </p>

                <h3 className="mt-3 text-2xl font-black leading-tight text-slate-900">
                  {program.title}
                </h3>

                <p className="mt-4 leading-7 text-slate-600">
                  {program.description}
                </p>
              </div>

              <a
                href="#admissions"
                className="relative mt-auto inline-flex w-fit items-center gap-2 pt-7 text-sm font-extrabold text-slate-900 transition-all group-hover:gap-4"
              >
                {t.learnMore}
                <span className="text-lg">→</span>
              </a>
            </article>
          );
        })}
      </div>
    </div>
  </section>
)}



{/* CAMPUS LIFE - LIFE BEYOND CLASSROOMS */}
{schoolConfig.navigation.campusLife && (
  <section
    id="campus-life"
    className="relative scroll-mt-24 overflow-hidden bg-[#FFF9ED] py-20 sm:py-28"
  >
    <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:gap-16 lg:px-8">

      {/* LEFT: CAMPUS FEATURE */}
      <div className="relative">
        <div className="absolute -left-5 -top-5 h-28 w-28 rounded-full bg-[var(--school-accent)]/70 sm:-left-8 sm:-top-8 sm:h-36 sm:w-36" />

        <div className="relative min-h-[420px] overflow-hidden rounded-[2rem] bg-[var(--school-primary)] shadow-xl sm:min-h-[500px] sm:rounded-[2.5rem]">
          {campusLifeImage ? (
            <>
              <Image
                src={campusLifeImage}
                alt={campusLifeTitle}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--school-primary)] to-slate-800">
              <span className="text-9xl font-black text-white/10">
                {schoolName.charAt(0)}
              </span>
            </div>
          )}

          <div className="relative z-10 flex min-h-[420px] flex-col justify-end p-7 text-white sm:min-h-[500px] sm:p-10">
            <span className="mb-5 w-fit rounded-full bg-white/15 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
              {campusLifeEyebrow}
            </span>

            <h2 className="max-w-xl text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
              {campusLifeTitle}
            </h2>

            <p className="mt-5 max-w-lg text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
              {campusLifeDescription}
            </p>
          </div>
        </div>

        <div className="absolute -bottom-5 -right-3 -z-10 h-28 w-28 rounded-[2rem] bg-sky-200 sm:-bottom-7 sm:-right-7 sm:h-36 sm:w-36" />
      </div>

      {/* RIGHT: SCHOOL VALUES */}
      <div className="pt-4 lg:pt-0">
        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
          <span className="h-2 w-2 rounded-full bg-emerald-600" />
          {campusLifeEyebrow}
        </span>

        <h3 className="mt-6 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
          {schoolValues.length > 0 ? valuesSectionTitle : t.valuesTitle}
        </h3>

        <p className="mt-4 max-w-lg leading-7 text-slate-500">
          {language === "en"
            ? "We create an environment where every student feels encouraged to discover their strengths and grow."
            : "हामी प्रत्येक विद्यार्थीलाई आफ्नो क्षमता पहिचान गर्न र अघि बढ्न प्रोत्साहित गर्ने वातावरण सिर्जना गर्छौँ।"}
        </p>

        {schoolValues.length > 0 ? (
          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {schoolValues.map((value, index) => {
              const cardStyles = [
                "bg-orange-50 border-orange-100",
                "bg-emerald-50 border-emerald-100",
                "bg-sky-50 border-sky-100",
                "bg-violet-50 border-violet-100",
              ];

              return (
                <div
                  key={value.id}
                  className={`rounded-2xl border p-5 transition duration-300 hover:-translate-y-1 hover:shadow-md ${cardStyles[index % cardStyles.length]}`}
                >
                  <span className="text-xs font-black tracking-widest text-slate-400">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <h4 className="mt-3 font-extrabold text-slate-800">
                    {value.title[language]}
                  </h4>

                  {value.description[language] && (
                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {value.description[language]}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-9 grid gap-4 sm:grid-cols-2">
            {t.campusFeatures.map((feature, index) => (
              <div
                key={feature}
                className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--school-primary)]/10 text-sm font-black text-[var(--school-primary)]">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="pt-1 text-sm font-bold leading-6 text-slate-700">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  </section>
)}



{/* NOTICES - SCHOOL ANNOUNCEMENT HUB */}
{schoolConfig.navigation.notices && (
  <section
    id="notices"
    className="relative scroll-mt-24 overflow-hidden bg-[#F5F8FF] py-20 sm:py-28"
  >
    <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-sky-200/40 blur-3xl" />

    <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
      {/* SECTION HEADER */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-orange-700">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            {noticesEyebrow}
          </span>

          <h2 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
            {noticesTitle}
          </h2>

          <p className="mt-4 leading-7 text-slate-500">
            {noticesDescription}
          </p>
        </div>

        <div className="group relative flex min-w-[190px] items-center gap-4 overflow-hidden rounded-2xl border border-slate-200/70 bg-white px-5 py-4 shadow-[0_12px_35px_rgba(15,23,42,0.07)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(15,23,42,0.11)]">
          <div className="pointer-events-none absolute -right-6 -top-8 h-20 w-20 rounded-full bg-[var(--school-accent)]/20 transition-transform duration-500 group-hover:scale-125" />

          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--school-primary)] text-white shadow-lg shadow-[var(--school-primary)]/20">
            <BellRing
              aria-hidden="true"
              className="h-5 w-5 stroke-[1.8]"
            />
          </span>

          <div className="relative min-w-0">
            <p className="text-2xl font-black leading-none tracking-tight text-slate-900">
              {notices.length.toString().padStart(2, "0")}
            </p>
            <p className="mt-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-500">
              {language === "en" ? "Published notices" : "प्रकाशित सूचनाहरू"}
            </p>
          </div>
        </div>
      </div>

      {/* NOTICES CONTENT */}
      {notices.length > 0 ? (
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {/* FEATURED NOTICE */}
          {(() => {
            const notice = notices[0];

            return (
              <article className="group relative flex flex-col overflow-hidden rounded-[2rem] bg-[var(--school-primary)] text-white shadow-xl lg:row-span-2">
                {notice.image ? (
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
                    className="relative block aspect-[16/9] w-full cursor-zoom-in overflow-hidden text-left"
                  >
                    <Image
                      src={notice.image}
                      alt={notice.title[language]}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </button>
                ) : (
                  <div className="flex aspect-[16/9] items-center justify-center bg-white/10">
                    <span className="text-7xl">📢</span>
                  </div>
                )}

                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full bg-[var(--school-accent)] px-4 py-2 text-xs font-black text-slate-900">
                      {language === "en" ? "FEATURED NOTICE" : "विशेष सूचना"}
                    </span>

                    <span className="rounded-full bg-white/15 px-3 py-1.5 text-xs font-semibold text-white">
                      {notice.category[language]}
                    </span>
                  </div>

                  <h3 className="mt-6 text-2xl font-black leading-tight sm:text-3xl">
                    {notice.title[language]}
                  </h3>

                  <p className="mt-4 leading-7 text-white/75">
                    {notice.description[language]}
                  </p>

                  <div className="mt-auto pt-7">
                    <div className="mb-5 flex items-center gap-2 text-sm text-white/65">
                      <span>◷</span>
                      <time dateTime={notice.date}>
                        {new Date(`${notice.date}T12:00:00`).toLocaleDateString(
                          language === "ne" ? "ne-NP" : "en-GB",
                          { day: "numeric", month: "short", year: "numeric" }
                        )}
                      </time>
                    </div>

                    {notice.attachmentUrl && (
                      <a
                        href={notice.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-extrabold text-[var(--school-primary)] transition hover:-translate-y-0.5 hover:bg-[var(--school-accent)]"
                      >
                        📄
                        {language === "en" ? "View PDF Attachment" : "PDF संलग्नक हेर्नुहोस्"}
                        ↗
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })()}

          {/* REMAINING NOTICES */}
          <div className="flex flex-col gap-5">
            {notices.slice(1).map((notice, index) => (
              <article
                key={notice.id}
                className="group rounded-[1.75rem] border border-slate-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-7"
              >
                <div className="flex items-start gap-4">
                  <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl text-2xl ${
                    index % 3 === 0
                      ? "bg-orange-100"
                      : index % 3 === 1
                        ? "bg-emerald-100"
                        : "bg-sky-100"
                  }`}>
                    📢
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-600">
                        {notice.category[language]}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(`${notice.date}T12:00:00`).toLocaleDateString(
                          language === "ne" ? "ne-NP" : "en-GB",
                          { day: "numeric", month: "short", year: "numeric" }
                        )}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-black leading-snug text-slate-800 transition group-hover:text-[var(--school-primary)]">
                      {notice.title[language]}
                    </h3>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-7 text-slate-500">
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
                    className="relative mt-5 block aspect-[16/9] w-full cursor-zoom-in overflow-hidden rounded-xl bg-slate-100 text-left"
                  >
                    <Image
                      src={notice.image}
                      alt={notice.title[language]}
                      fill
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.02]"
                    />
                  </button>
                )}

                {notice.attachmentUrl && (
                  <a
                    href={notice.attachmentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-[var(--school-primary)] hover:underline"
                  >
                    📄
                    {language === "en" ? "View PDF Attachment" : "PDF संलग्नक हेर्नुहोस्"}
                    ↗
                  </a>
                )}
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-12 rounded-[2rem] border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-100 text-3xl">
            📢
          </div>
          <h3 className="mt-5 text-xl font-black text-slate-800">
            {language === "en"
              ? "No published notices yet"
              : "हाल कुनै प्रकाशित सूचना छैन"}
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            {language === "en"
              ? "Please check back for school announcements."
              : "विद्यालयका नयाँ सूचनाका लागि पुनः हेर्नुहोस्।"}
          </p>
        </div>
      )}
    </div>
  </section>
)}





{/* GALLERY - MOMENTS THAT MATTER */}
<section id="gallery" className="relative overflow-hidden bg-white py-20 sm:py-28">
  <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
    {/* HEADER */}
    <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-sky-800">
          <span className="h-2 w-2 rounded-full bg-sky-500" />
          {galleryEyebrow}
        </span>

        <h2 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
          {galleryTitle}
        </h2>

        <p className="mt-4 leading-7 text-slate-500">
          {galleryDescription}
        </p>
      </div>

      <div className="hidden rounded-2xl bg-orange-100 px-5 py-4 sm:block">
        <span className="text-2xl">📸</span>
        <p className="mt-1 text-xs font-extrabold text-orange-800">
          {gallery.length} {language === "en" ? "Moments captured" : "संग्रहित क्षणहरू"}
        </p>
      </div>
    </div>

    {/* GALLERY */}
    {gallery.length === 0 ? (
      <div className="rounded-[2rem] border-2 border-dashed border-slate-200 bg-[#F5F8FF] px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sky-100 text-3xl">
          🖼️
        </div>
        <p className="mt-5 font-semibold text-slate-500">
          {t.gallery.empty}
        </p>
      </div>
    ) : (
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {gallery.map((item, index) => {
          const isFeatured = index === 0;

          return (
            <article
              key={item.id}
              className={`group relative overflow-hidden rounded-[1.75rem] bg-slate-100 ${
                isFeatured ? "md:col-span-2 md:row-span-2" : ""
              }`}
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
                className={`relative block w-full cursor-zoom-in overflow-hidden text-left ${
                  isFeatured ? "aspect-[4/3] h-full min-h-[320px] md:min-h-[520px]" : "aspect-[4/3]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.imageUrl}
                  alt={item.title[language] || "School gallery image"}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-90 transition duration-300 group-hover:opacity-100" />

                <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-7">
                  <span className="inline-flex rounded-full bg-white/20 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md">
                    {item.category}
                  </span>

                  <h3 className={`mt-3 font-black leading-tight ${
                    isFeatured ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"
                  }`}>
                    {item.title[language] || item.title.en}
                  </h3>

                  {item.description && (
                    <p className={`mt-2 leading-6 text-white/75 ${
                      isFeatured ? "line-clamp-3 text-sm" : "line-clamp-2 text-xs"
                    }`}>
                      {item.description}
                    </p>
                  )}
                </div>

                <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-lg text-slate-800 opacity-0 shadow-lg transition duration-300 group-hover:opacity-100">
                  ↗
                </span>
              </button>
            </article>
          );
        })}
      </div>
    )}
  </div>
</section>



{/* FACULTY - MEET OUR EDUCATORS */}
<section id="faculty" className="relative overflow-hidden bg-[#FFF9ED] py-20 sm:py-28">
  <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />

  <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
    {/* HEADER */}
    <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-2 rounded-full bg-violet-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-violet-800">
          <span className="h-2 w-2 rounded-full bg-violet-500" />
          {facultyEyebrow}
        </span>

        <h2 className="mt-6 text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
          {facultyTitle}
        </h2>

        <p className="mt-4 leading-7 text-slate-500">
          {facultyDescription}
        </p>
      </div>

      <div className="hidden rounded-2xl bg-white px-5 py-4 shadow-sm sm:block">
        <span className="text-2xl font-black text-[var(--school-primary)]">
          {String(faculty.length).padStart(2, "0")}
        </span>
        <p className="mt-1 text-xs font-bold text-slate-500">
          {language === "en" ? "Dedicated educators" : "समर्पित शिक्षकहरू"}
        </p>
      </div>
    </div>

    {/* FACULTY GRID */}
    {faculty.length === 0 ? (
      <div className="rounded-[2rem] border-2 border-dashed border-slate-200 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-3xl">
          👩‍🏫
        </div>
        <p className="mt-5 font-semibold text-slate-500">
          {t.faculty.empty}
        </p>
      </div>
    ) : (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {faculty.map((member, index) => {
          const cardStyles = [
            {
              background: "bg-orange-100",
              badge: "bg-orange-200 text-orange-800",
            },
            {
              background: "bg-emerald-100",
              badge: "bg-emerald-200 text-emerald-800",
            },
            {
              background: "bg-sky-100",
              badge: "bg-sky-200 text-sky-800",
            },
          ][index % 3];

          return (
            <article
              key={member.id}
              className="group overflow-hidden rounded-[2rem] border border-white bg-white shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-xl"
            >
              {/* PORTRAIT */}
              <div className={`relative p-4 pb-0 ${cardStyles.background}`}>
                <div className="relative h-72 overflow-hidden rounded-[1.5rem] bg-white/50 sm:h-80">
                  {member.photo ? (
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxImage({
                          src: member.photo!,
                          alt: member.name[language],
                        })
                      }
                      aria-label={
                        language === "en"
                          ? `View full image: ${member.name.en}`
                          : `पूरा तस्बिर हेर्नुहोस्: ${member.name.ne}`
                      }
                      className="absolute inset-0 block h-full w-full cursor-zoom-in text-left"
                    >
                      <Image
                        src={member.photo}
                        alt={member.name[language]}
                        fill
                        className="object-cover object-top transition duration-700 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </button>
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <span className="text-8xl font-black text-slate-400/50">
                        {member.name[language].charAt(0)}
                      </span>
                    </div>
                  )}
                </div>

                <span className={`absolute left-7 top-7 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-wider ${cardStyles.badge}`}>
                  {language === "en" ? "Our educator" : "हाम्रा शिक्षक"}
                </span>
              </div>

              {/* PROFILE DETAILS */}
              <div className="p-6 sm:p-7">
                <h3 className="text-xl font-black text-slate-900">
                  {member.name[language]}
                </h3>

                <p className="mt-2 text-sm font-extrabold text-[var(--school-primary)]">
                  {member.position[language]}
                </p>

                {member.qualification && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">
                    <span>🎓</span>
                    {member.qualification}
                  </div>
                )}

                {member.biography && (
                  <p className="mt-4 line-clamp-3 text-sm leading-7 text-slate-500">
                    {member.biography}
                  </p>
                )}

                <div className="mt-6 h-1 w-12 rounded-full bg-[var(--school-accent)] transition-all duration-300 group-hover:w-20" />
              </div>
            </article>
          );
        })}
      </div>
    )}
  </div>
</section>

 

{/* STORIES - REAL MOMENTS, REAL STORIES */}
{stories.length > 0 && (
  <section id="stories" className="relative overflow-hidden bg-[#F5F8FF] py-20 sm:py-28">
    <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">

      {/* HEADER */}
      <div className="mb-12 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-rose-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-rose-800">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            {storiesEyebrow}
          </span>

          <h2 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
            {storiesTitle}
          </h2>

          <p className="mt-4 leading-7 text-slate-500">
            {storiesDescription}
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm">
          <span className="text-2xl">🎬</span>
          <div>
            <p className="text-sm font-black text-slate-800">
              {stories.length}
            </p>
            <p className="text-xs font-medium text-slate-500">
              {language === "en" ? "School stories" : "विद्यालयका कथाहरू"}
            </p>
          </div>
        </div>
      </div>

      {/* VIDEO STORIES */}
      <div className="grid gap-6 lg:grid-cols-5">

        {stories.map((story, index) => {
          const getYouTubeThumbnail = (url: string) => {
            try {
              const parsedUrl = new URL(url);
              let videoId = parsedUrl.searchParams.get("v");

              if (parsedUrl.hostname.includes("youtu.be")) {
                videoId = parsedUrl.pathname.slice(1);
              }

              if (!videoId && parsedUrl.pathname.includes("/embed/")) {
                videoId = parsedUrl.pathname.split("/embed/")[1];
              }

              return videoId
                ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`
                : "";
            } catch {
              return "";
            }
          };

          const imageUrl = story.thumbnail || getYouTubeThumbnail(story.videoUrl);
          const isFeatured = index === 0;

          return (
            <article
              key={story.id}
              className={`group overflow-hidden rounded-[2rem] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${
                isFeatured ? "lg:col-span-3 lg:row-span-2" : "lg:col-span-2"
              }`}
            >
              <a
                href={story.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`relative block overflow-hidden bg-slate-900 ${
                  isFeatured ? "aspect-video h-full min-h-[280px] lg:min-h-[420px]" : "aspect-video"
                }`}
                aria-label={`Watch ${story.title[language]}`}
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={story.title[language]}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-[var(--school-primary)]">
                    <span className="text-6xl text-white">▶</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />

                {story.category && (
                  <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[var(--school-primary)]">
                    {story.category}
                  </span>
                )}

                <span className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[var(--school-primary)] shadow-xl transition duration-300 group-hover:scale-110 ${
                  isFeatured ? "h-20 w-20 text-3xl" : "h-14 w-14 text-xl"
                }`}>
                  ▶
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
                  <h3 className={`font-black leading-tight text-white ${
                    isFeatured ? "text-2xl sm:text-3xl" : "text-lg sm:text-xl"
                  }`}>
                    {story.title[language]}
                  </h3>

                  {story.description[language] && (
                    <p className={`mt-2 leading-6 text-white/75 ${
                      isFeatured ? "line-clamp-3 text-sm" : "line-clamp-2 text-xs"
                    }`}>
                      {story.description[language]}
                    </p>
                  )}
                </div>
              </a>
            </article>
          );
        })}
      </div>
    </div>
  </section>
)}



{/* EVENTS - WHAT'S HAPPENING AT SCHOOL */}
{events.length > 0 && (
  <section
    id="events"
    className="relative scroll-mt-24 overflow-hidden bg-white py-20 sm:py-28"
  >
    <div className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-emerald-100/60 blur-3xl" />

    <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-8">
      {/* HEADER */}
      <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            {eventsEyebrow}
          </span>

          <h2 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
            {eventsTitle}
          </h2>

          <p className="mt-4 leading-7 text-slate-500">
            {eventsDescription}
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-2xl bg-[#F0FDF4] px-5 py-4">
          <span className="text-2xl">🎉</span>
          <div>
            <p className="text-sm font-black text-slate-800">
              {events.length}
            </p>
            <p className="text-xs font-semibold text-slate-500">
              {language === "en" ? "School events" : "विद्यालयका कार्यक्रमहरू"}
            </p>
          </div>
        </div>
      </div>

      {/* FEATURED EVENT */}
      {(() => {
        const event = events[0];

        return (
          <article className="group grid overflow-hidden rounded-[2rem] bg-[#FFF4E8] shadow-sm lg:grid-cols-2">
            <div className="relative min-h-[280px] bg-orange-100 lg:min-h-[420px]">
              {event.image ? (
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src: event.image!,
                      alt: event.title[language],
                    })
                  }
                  aria-label={
                    language === "en"
                      ? `View full image: ${event.title.en}`
                      : `पूरा तस्बिर हेर्नुहोस्: ${event.title.ne}`
                  }
                  className="absolute inset-0 block h-full w-full cursor-zoom-in text-left"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={event.image}
                    alt={event.title[language]}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </button>
              ) : (
                <div className="flex h-full min-h-[280px] items-center justify-center text-8xl">
                  🎉
                </div>
              )}

              <span className="absolute left-6 top-6 rounded-full bg-white px-4 py-2 text-xs font-black uppercase tracking-wider text-orange-700 shadow-sm">
                {language === "en" ? "Featured event" : "विशेष कार्यक्रम"}
              </span>
            </div>

            <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-orange-200 text-orange-900">
                  <span className="text-2xl font-black leading-none">
                    {new Date(event.startDate).toLocaleDateString(
                      language === "ne" ? "ne-NP" : "en-GB",
                      { day: "numeric" }
                    )}
                  </span>
                  <span className="mt-1 text-[10px] font-extrabold uppercase">
                    {new Date(event.startDate).toLocaleDateString(
                      language === "ne" ? "ne-NP" : "en-GB",
                      { month: "short" }
                    )}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-orange-700">
                    {new Date(event.startDate).toLocaleDateString(
                      language === "ne" ? "ne-NP" : "en-GB",
                      { weekday: "long", year: "numeric" }
                    )}
                  </p>
                  {event.location && (
                    <p className="mt-1 text-sm text-slate-500">
                      📍 {event.location}
                    </p>
                  )}
                </div>
              </div>

              <h3 className="mt-7 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
                {event.title[language]}
              </h3>

              {event.description && (
                <p className="mt-5 leading-8 text-slate-600">
                  {event.description[language]}
                </p>
              )}

              {event.endDate && (
                <p className="mt-5 text-xs font-semibold text-slate-500">
                  {language === "en" ? "Ends: " : "समाप्ति: "}
                  {new Date(event.endDate).toLocaleDateString(
                    language === "ne" ? "ne-NP" : "en-GB",
                    { day: "numeric", month: "long", year: "numeric" }
                  )}
                </p>
              )}
            </div>
          </article>
        );
      })()}

      {/* OTHER EVENTS */}
      {events.length > 1 && (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {events.slice(1).map((event, index) => (
            <article
              key={event.id}
              className="group flex gap-4 rounded-[1.75rem] border border-slate-100 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg sm:gap-5 sm:p-6"
            >
              <div className={`flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl ${
                index % 3 === 0
                  ? "bg-emerald-100 text-emerald-800"
                  : index % 3 === 1
                    ? "bg-sky-100 text-sky-800"
                    : "bg-violet-100 text-violet-800"
              }`}>
                <span className="text-2xl font-black leading-none">
                  {new Date(event.startDate).toLocaleDateString(
                    language === "ne" ? "ne-NP" : "en-GB",
                    { day: "numeric" }
                  )}
                </span>
                <span className="mt-1 text-[10px] font-extrabold uppercase">
                  {new Date(event.startDate).toLocaleDateString(
                    language === "ne" ? "ne-NP" : "en-GB",
                    { month: "short" }
                  )}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-slate-400">
                  {new Date(event.startDate).toLocaleDateString(
                    language === "ne" ? "ne-NP" : "en-GB",
                    { month: "long", year: "numeric" }
                  )}
                </p>

                <h3 className="mt-2 text-lg font-black leading-snug text-slate-800 transition group-hover:text-[var(--school-primary)]">
                  {event.title[language]}
                </h3>

                {event.location && (
                  <p className="mt-2 text-xs text-slate-500">
                    📍 {event.location}
                  </p>
                )}

                {event.description && (
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-500">
                    {event.description[language]}
                  </p>
                )}

                {event.endDate && (
                  <p className="mt-3 text-xs text-slate-400">
                    {language === "en" ? "Ends: " : "समाप्ति: "}
                    {new Date(event.endDate).toLocaleDateString(
                      language === "ne" ? "ne-NP" : "en-GB",
                      { day: "numeric", month: "short", year: "numeric" }
                    )}
                  </p>
                )}

                {event.image && (
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxImage({
                        src: event.image!,
                        alt: event.title[language],
                      })
                    }
                    className="mt-3 text-xs font-extrabold text-[var(--school-primary)] hover:underline"
                  >
                    {language === "en" ? "View event photo ↗" : "कार्यक्रमको तस्बिर हेर्नुहोस् ↗"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  </section>
)}





{/* ADMISSIONS - YOUR JOURNEY STARTS HERE */}
{schoolConfig.navigation.admissions && (
  <section
    id="admissions"
    className="relative scroll-mt-24 overflow-hidden bg-[#FFF9ED] px-5 py-20 sm:py-28"
  >
    <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full bg-orange-200/40 blur-3xl" />
    <div className="pointer-events-none absolute -right-20 top-0 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />

    <div className="relative mx-auto max-w-7xl">
      {/* SECTION INTRO */}
      <div className="mx-auto mb-14 max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-orange-800">
          <span className="h-2 w-2 rounded-full bg-orange-500" />
          {admissionsEyebrow}
        </span>

        <h2 className="mt-6 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
          {admissionsTitle}
        </h2>

        <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
          {admissionsDescription}
        </p>
      </div>

      {/* ADMISSIONS CONTENT */}
      <div className="grid items-stretch gap-7 lg:grid-cols-[0.85fr_1.15fr]">
        {/* WELCOME PANEL */}
        <div className="relative flex flex-col overflow-hidden rounded-[2rem] bg-[var(--school-primary)] p-8 text-white sm:p-10 lg:p-12">
          <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full border-[28px] border-white/10" />
          <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-white/5" />

          <div className="relative">
            <span className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white">
              {language === "en" ? "Welcome to our school" : "हाम्रो विद्यालयमा स्वागत छ"}
            </span>

            <div className="mt-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--school-accent)] text-3xl shadow-lg">
              🎓
            </div>

            <h3 className="mt-7 text-3xl font-black leading-tight sm:text-4xl">
              {language === "en"
                ? "Every great journey begins with a first step."
                : "हरेक महान यात्राको सुरुवात पहिलो कदमबाट हुन्छ।"}
            </h3>

            <p className="mt-5 max-w-md leading-8 text-white/75">
              {admissionsDescription}
            </p>
          </div>

          {/* CONTACT DETAILS */}
          <div className="relative mt-auto space-y-5 border-t border-white/15 pt-9">
            <p className="text-xs font-extrabold uppercase tracking-widest text-white/50">
              {language === "en" ? "Get in touch" : "सम्पर्क गर्नुहोस्"}
            </p>

            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
                ✉️
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-white/55">
                  {language === "ne" ? "इमेल" : "Email"}
                </p>
                <p className="mt-1 break-all font-semibold">
                  {schoolConfig.contact.email}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
                📞
              </span>
              <div>
                <p className="text-xs font-medium text-white/55">
                  {language === "ne" ? "फोन" : "Phone"}
                </p>
                <p className="mt-1 font-semibold">
                  {schoolConfig.contact.phone}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* APPLICATION FORM */}
        <div className="rounded-[2rem] border border-orange-100 bg-white p-6 shadow-[0_20px_60px_rgba(15,23,42,0.06)] sm:p-9 lg:p-11">
          <div className="mb-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-xl">
                📝
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                {language === "en" ? "Application form" : "आवेदन फारम"}
              </span>
            </div>

            <h3 className="mt-6 text-2xl font-black text-slate-900 sm:text-3xl">
              {admissionsFormTitle}
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-500">
              {admissionsFormDescription}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-7">
            <AdmissionForm language={language} />
          </div>
        </div>
      </div>
    </div>
  </section>
)}



<SchoolMapSection language={language} />

      {/* FOOTER - A BRIGHT FINISH */}
<footer className="relative overflow-hidden bg-slate-950 text-white">
  {/* DECORATIVE BACKGROUND */}
  <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
  <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-orange-500/10 blur-3xl" />

  <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-16 sm:px-8 sm:pt-20">
    {/* CLOSING MESSAGE */}
    <div className="mb-14 overflow-hidden rounded-[2rem] bg-[var(--school-primary)] p-8 sm:p-10 lg:p-12">
      <div className="flex flex-col gap-7 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-white">
            {language === "en" ? "Be part of our community" : "हाम्रो समुदायको हिस्सा बन्नुहोस्"}
          </span>

          <h2 className="mt-6 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
            {language === "en"
              ? "Together, let's build a brighter future."
              : "सँगै मिलेर उज्ज्वल भविष्य निर्माण गरौँ।"}
          </h2>

          <p className="mt-4 max-w-xl leading-7 text-white/75">
            {schoolConfig.footer.description[language] || t.footerDescription}
          </p>
        </div>

        <a
          href="#admissions"
          className="inline-flex shrink-0 items-center justify-center gap-3 self-start rounded-full bg-[var(--school-accent)] px-7 py-4 text-sm font-black text-slate-950 shadow-lg transition hover:-translate-y-1 hover:shadow-xl sm:self-center"
        >
          {language === "en" ? "Join Our School" : "भर्ना हुनुहोस्"}
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>

    {/* FOOTER COLUMNS */}
    <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_1fr] lg:gap-16">
      {/* SCHOOL BRAND */}
      <div>
        <a href="#home" className="inline-flex items-center gap-3">
          {schoolLogo ? (
            <Image
              src={schoolLogo}
              alt={schoolLogoAlt}
              width={48}
              height={48}
              className="h-12 w-12 shrink-0 rounded-xl bg-white object-contain p-1"
            />
          ) : (
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-xl font-black text-[var(--school-accent)]">
              {schoolName.charAt(0)}
            </span>
          )}

          <span className="text-xl font-black tracking-tight">
            {schoolName}
          </span>
        </a>

        <p className="mt-6 max-w-md text-sm leading-8 text-white/60">
          {schoolConfig.footer.description[language] || t.footerDescription}
        </p>

        <p className="mt-4 max-w-md text-sm leading-7 text-white/40">
          {description}
        </p>

        <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/60">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          {language === "en" ? "Learning. Growing. Achieving." : "सिकाइ। विकास। सफलता।"}
        </div>
      </div>

      {/* QUICK LINKS */}
      <div>
        <h3 className="text-sm font-black uppercase tracking-widest text-white">
          {t.quickLinks}
        </h3>

        <ul className="mt-6 space-y-4 text-sm text-white/55">
          {navItems.map((item) => (
            <li key={item.href}>
              <a
                className="inline-flex items-center gap-2 transition hover:translate-x-1 hover:text-white"
                href={item.href}
              >
                <span className="text-[var(--school-accent)]">›</span>
                {item.label}
              </a>
            </li>
          ))}

          <li>
            <a
              href="/admin/login"
              className="inline-flex items-center gap-2 font-semibold text-white/80 transition hover:text-white"
            >
              <span className="text-[var(--school-accent)]">↗</span>
              {t.portalLogin}
            </a>
          </li>
        </ul>
      </div>

      {/* CONTACT */}
      <div>
        <h3 className="text-sm font-black uppercase tracking-widest text-white">
          {t.contact}
        </h3>

        <ul className="mt-6 space-y-6 text-sm">
          <li className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
              📍
            </span>
            <div>
              <span className="block text-xs font-semibold text-white/35">
                {t.address}
              </span>
              <span className="mt-1 block leading-6 text-white/70">
                {address}
              </span>
            </div>
          </li>

          <li className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
              📞
            </span>
            <div>
              <span className="block text-xs font-semibold text-white/35">
                {t.phone}
              </span>
              <a
                href={`tel:${schoolConfig.contact.phone}`}
                className="mt-1 block text-white/70 transition hover:text-white"
              >
                {schoolConfig.contact.phone}
              </a>
            </div>
          </li>

          <li className="flex items-start gap-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-lg">
              ✉️
            </span>
            <div className="min-w-0">
              <span className="block text-xs font-semibold text-white/35">
                {t.email}
              </span>
              <a
                href={`mailto:${schoolConfig.contact.email}`}
                className="mt-1 block break-all text-white/70 transition hover:text-white"
              >
                {schoolConfig.contact.email}
              </a>
            </div>
          </li>
        </ul>
        <SchoolSocialLinks language={language} />
      </div>
    </div>

    {/* COPYRIGHT */}
    <div className="flex flex-col gap-4 pt-7 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
      <p>
        © {new Date().getFullYear()} {schoolName}. {t.copyright}
      </p>

      <p>{t.demoNote}</p>
    </div>
  </div>
</footer>




      {/* SHARED IMAGE LIGHTBOX — notices, events, gallery, and faculty all open here */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image viewer"
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            aria-label="Close image viewer"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-3xl leading-none text-white transition hover:bg-white/30"
          >
            ×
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