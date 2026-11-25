
export type DesignPreset =
  | "premium-modern"
  | "traditional-academic"
  | "modern-vibrant"
  | "international-school";

export type FontFamily = "modern" | "classic" | "elegant";

export type DesignSettings = {
  fontFamily?: FontFamily;
  [key: string]: unknown;
};

export type SchoolConfig = {
  id: string;

  name: { en: string; ne: string };
  tagline: { en: string; ne: string };
  description: { en: string; ne: string };

  footer: {
    description: { en: string; ne: string };
  };

  hero: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
    image: string;
  };

  about: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
    description2: { en: string; ne: string };
    image: string;
  };

  academics: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
  };

  campusLife: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
    image: string;
  };

  valuesSection: {
    title: { en: string; ne: string };
    values: {
      id: string;
      title: { en: string; ne: string };
      description: { en: string; ne: string };
    }[];
  };

  noticesSection: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
  };

  gallerySection: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
  };

  facultySection: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
  };

  storiesSection: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
  };

  eventsSection: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
  };

  admissionsSection: {
    eyebrow: { en: string; ne: string };
    title: { en: string; ne: string };
    description: { en: string; ne: string };
    formTitle: { en: string; ne: string };
    formDescription: { en: string; ne: string };
    buttonText: { en: string; ne: string };
  };

  logo: {
    src: string | null;
    alt: { en: string; ne: string };
  };

  contact: {
    address: { en: string; ne: string };
    phone: string;
    email: string;
  };

  branding: {
    primary: string;
    secondary: string;
    accent: string;
  };

  designPreset: DesignPreset;
  designSettings: DesignSettings | null;

  website: string | null;
  favicon: string | null;

  social: {
    facebook: string | null;
    instagram: string | null;
    youtube: string | null;
    tiktok: string | null;
  };

  mapEmbedUrl: string | null;

  seo: {
    title: string;
    description: string;
  };

  notices: {
    id: string;
    title: { en: string; ne: string };
    date: string;
    category: { en: string; ne: string };
  }[];

  navigation: {
    about: boolean;
    academics: boolean;
    campusLife: boolean;
    notices: boolean;
    admissions: boolean;
  };
};

export const schoolConfig: SchoolConfig = {
  id: "eduvista-demo",

  name: {
    en: "EduVista Academy",
    ne: "एडुभिस्टा एकेडेमी",
  },

  tagline: {
    en: "Learn Today. Lead Tomorrow.",
    ne: "आज सिकौँ, भोलि नेतृत्व गरौँ।",
  },

  description: {
    en: "A nurturing learning community focused on academic excellence, character, and creativity.",
    ne: "शैक्षिक उत्कृष्टता, असल चरित्र र सिर्जनशीलतामा केन्द्रित सिकाइ समुदाय।",
  },

  footer: {
    description: {
      en: "EduVista Academy is committed to providing quality education and helping every student learn, grow, and succeed.",
      ne: "एडुभिस्टा एकेडेमी प्रत्येक विद्यार्थीलाई गुणस्तरीय शिक्षा प्रदान गर्दै सिक्न, हुर्कन र सफल बन्न सहयोग गर्न प्रतिबद्ध छ।",
    },
  },

  hero: {
    eyebrow: {
      en: "Welcome to our school",
      ne: "हाम्रो विद्यालयमा स्वागत छ",
    },
    title: {
      en: "Inspiring Young Minds for a Brighter Future",
      ne: "उज्ज्वल भविष्यका लागि युवा प्रतिभालाई प्रेरित गर्दै",
    },
    description: {
      en: "We provide a nurturing environment where students learn, grow, and prepare for a brighter future.",
      ne: "विद्यार्थीहरूलाई सिक्न, हुर्कन र उज्ज्वल भविष्यका लागि तयार हुन सहयोग गर्ने वातावरण।",
    },
    image: "",
  },

  about: {
    eyebrow: {
      en: "Welcome to our school",
      ne: "हाम्रो विद्यालयमा स्वागत छ",
    },
    title: {
      en: "Education that goes beyond the classroom.",
      ne: "कक्षाकोठाभन्दा फराकिलो शिक्षा।",
    },
    description: {
      en: "We believe meaningful education combines strong academic foundations with creativity, confidence, kindness, and practical life skills.",
      ne: "हामी गुणस्तरीय शिक्षासँगै सिर्जनशीलता, आत्मविश्वास, दयालुपन र जीवनोपयोगी सीपलाई महत्त्व दिन्छौँ।",
    },
    description2: {
      en: "Our goal is to help every learner discover their strengths and become a thoughtful, capable member of society.",
      ne: "प्रत्येक विद्यार्थीले आफ्नो क्षमता पहिचान गरी समाजको जिम्मेवार र सक्षम सदस्य बन्न सकोस् भन्ने हाम्रो लक्ष्य हो।",
    },
    image: "",
  },

  academics: {
    eyebrow: {
      en: "Learning for the future",
      ne: "भविष्यका लागि सिकाइ",
    },
    title: {
      en: "A strong foundation for lifelong learning.",
      ne: "जीवनभरको सिकाइका लागि बलियो आधार।",
    },
    description: {
      en: "Our academic programmes encourage curiosity, critical thinking, creativity, and a genuine love of learning at every stage.",
      ne: "हाम्रा शैक्षिक कार्यक्रमहरूले प्रत्येक तहमा जिज्ञासा, आलोचनात्मक सोच, सिर्जनशीलता र सिकाइप्रतिको रुचिलाई प्रोत्साहन गर्छन्।",
    },
  },

  campusLife: {
    eyebrow: {
      en: "Life beyond the classroom",
      ne: "कक्षाकोठाभन्दा बाहिरको जीवन",
    },
    title: {
      en: "Discover, participate, and grow together.",
      ne: "खोजौँ, सहभागी बनौँ र सँगै अघि बढौँ।",
    },
    description: {
      en: "From sports and creative activities to cultural celebrations, students discover their talents, build friendships, and develop confidence.",
      ne: "खेलकुद, सिर्जनात्मक गतिविधि र सांस्कृतिक कार्यक्रममार्फत विद्यार्थीहरूले आफ्नो प्रतिभा पहिचान गर्छन्, मित्रता बढाउँछन् र आत्मविश्वास विकास गर्छन्।",
    },
    image: "",
  },

  valuesSection: {
    title: {
      en: "Our Core Values",
      ne: "हाम्रा मुख्य मूल्यहरू",
    },
    values: [
      {
        id: "value-1",
        title: { en: "Excellence", ne: "उत्कृष्टता" },
        description: {
          en: "We encourage every student to aim high and do their best.",
          ne: "हामी प्रत्येक विद्यार्थीलाई उत्कृष्ट बन्न र आफ्नो क्षमताको पूर्ण उपयोग गर्न प्रोत्साहित गर्छौँ।",
        },
      },
      {
        id: "value-2",
        title: { en: "Integrity", ne: "इमानदारी" },
        description: {
          en: "We develop honesty, responsibility, and strong character.",
          ne: "हामी इमानदारी, जिम्मेवारी र असल चरित्रको विकास गर्छौँ।",
        },
      },
      {
        id: "value-3",
        title: { en: "Creativity", ne: "सिर्जनशीलता" },
        description: {
          en: "We inspire curiosity, imagination, and innovative thinking.",
          ne: "हामी जिज्ञासा, कल्पनाशीलता र नयाँ सोचलाई प्रोत्साहन गर्छौँ।",
        },
      },
    ],
  },

  noticesSection: {
    eyebrow: {
      en: "Stay informed",
      ne: "जानकारीसँग अपडेट रहनुहोस्",
    },
    title: {
      en: "Latest news and announcements",
      ne: "नवीनतम समाचार तथा सूचनाहरू",
    },
    description: {
      en: "Keep up with important school announcements, updates, and upcoming opportunities.",
      ne: "विद्यालयका महत्त्वपूर्ण सूचना, जानकारी तथा आगामी अवसरहरूबारे जानकार रहनुहोस्।",
    },
  },

  gallerySection: {
    eyebrow: {
      en: "Moments at our school",
      ne: "हाम्रो विद्यालयका यादगार पलहरू",
    },
    title: {
      en: "Life, learning, and memories",
      ne: "जीवन, सिकाइ र सम्झनाहरू",
    },
    description: {
      en: "Explore moments from our classrooms, celebrations, activities, and everyday school life.",
      ne: "हाम्रा कक्षाकोठा, उत्सव, गतिविधि तथा दैनिक विद्यालय जीवनका यादगार पलहरू हेर्नुहोस्।",
    },
  },

  facultySection: {
    eyebrow: {
      en: "Meet our educators",
      ne: "हाम्रा शिक्षकहरूसँग परिचित हुनुहोस्",
    },
    title: {
      en: "The people who inspire learning",
      ne: "सिकाइलाई प्रेरणा दिने व्यक्तित्वहरू",
    },
    description: {
      en: "Our dedicated teachers bring knowledge, experience, and care to every student's learning journey.",
      ne: "हाम्रा समर्पित शिक्षकहरूले प्रत्येक विद्यार्थीको सिकाइ यात्रामा ज्ञान, अनुभव र माया प्रदान गर्नुहुन्छ।",
    },
  },

  storiesSection: {
    eyebrow: {
      en: "Stories from our community",
      ne: "हाम्रो समुदायका कथाहरू",
    },
    title: {
      en: "Every student has a story",
      ne: "हरेक विद्यार्थीसँग एउटा कथा छ",
    },
    description: {
      en: "Discover the experiences, achievements, and memorable journeys of our students and school community.",
      ne: "हाम्रा विद्यार्थी तथा विद्यालय समुदायका अनुभव, उपलब्धि र अविस्मरणीय यात्राहरू जान्नुहोस्।",
    },
  },

  eventsSection: {
    eyebrow: {
      en: "What's happening",
      ne: "विद्यालयमा के हुँदैछ",
    },
    title: {
      en: "Upcoming events and activities",
      ne: "आगामी कार्यक्रम तथा गतिविधिहरू",
    },
    description: {
      en: "Stay connected with the celebrations, activities, and important events happening in our school community.",
      ne: "हाम्रो विद्यालय समुदायमा हुने उत्सव, गतिविधि तथा महत्त्वपूर्ण कार्यक्रमहरूसँग जोडिइरहनुहोस्।",
    },
  },

  admissionsSection: {
    eyebrow: {
      en: "Start your journey",
      ne: "आफ्नो यात्रा सुरु गर्नुहोस्",
    },
    title: {
      en: "Give your child a brighter future",
      ne: "आफ्नो बच्चालाई उज्ज्वल भविष्य दिनुहोस्",
    },
    description: {
      en: "Take the first step towards quality education. Contact us or submit an admission inquiry today.",
      ne: "गुणस्तरीय शिक्षातर्फ पहिलो कदम चाल्नुहोस्। आजै हामीलाई सम्पर्क गर्नुहोस् वा भर्ना सोधपुछ पठाउनुहोस्।",
    },
    formTitle: {
      en: "Admission inquiry",
      ne: "भर्नासम्बन्धी सोधपुछ",
    },
    formDescription: {
      en: "Fill in the details below and our team will contact you.",
      ne: "तलका विवरण भर्नुहोस् र हाम्रो टोलीले तपाईंलाई सम्पर्क गर्नेछ।",
    },
    buttonText: {
      en: "Submit inquiry",
      ne: "सोधपुछ पठाउनुहोस्",
    },
  },

  logo: {
    src: "/school-logo.png",
    alt: {
      en: "EduVista Academy logo",
      ne: "एडुभिस्टा एकेडेमीको लोगो",
    },
  },

  contact: {
    address: {
      en: "Kathmandu, Nepal",
      ne: "काठमाडौं, नेपाल",
    },
    phone: "+977-9800000000",
    email: "info@example.com",
  },

  branding: {
    primary: "#102A43",
    secondary: "#FFFFFF",
    accent: "#D4A84F",
  },

  designPreset: "premium-modern",
  designSettings: null,

  website: null,
  favicon: null,

  social: {
    facebook: null,
    instagram: null,
    youtube: null,
    tiktok: null,
  },

  mapEmbedUrl: null,

  seo: {
    title: "EduVista Academy",
    description:
      "EduVista Academy is committed to quality education and student growth.",
  },

  notices: [
    {
      id: "admission-2027",
      title: {
        en: "Admission Open for the New Academic Session",
        ne: "नयाँ शैक्षिक सत्रका लागि भर्ना खुला",
      },
      date: "2026-10-15",
      category: {
        en: "Admissions",
        ne: "भर्ना",
      },
    },
    {
      id: "holiday-notice",
      title: {
        en: "School Holiday Notice",
        ne: "विद्यालय बिदासम्बन्धी सूचना",
      },
      date: "2026-10-20",
      category: {
        en: "General Notice",
        ne: "सामान्य सूचना",
      },
    },
  ],

  navigation: {
    about: true,
    academics: true,
    campusLife: true,
    notices: true,
    admissions: true,
  },
};
