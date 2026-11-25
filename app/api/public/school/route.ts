
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { resolvePublicSchool } from "@/lib/public-school";

export async function GET(request: Request) {
  try {
    // 1. Identify the school using its domain.
    const school = await resolvePublicSchool(request);

    if (!school || school.status !== "ACTIVE") {
      return NextResponse.json(
        { error: "School website not found or inactive." },
        {
          status: 404,
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    // 2. Fetch the school's website configuration.
    const schoolData = await prisma.school.findUnique({
      where: {
        id: school.id,
      },
      select: {
        id: true,
        name: true,
        nameNe: true,
        tagline: true,
        taglineNe: true,
        description: true,
        descriptionNe: true,
        footerDescription: true,
        footerDescriptionNe: true,

        // Homepage hero content
        heroEyebrow: true,
        heroEyebrowNe: true,
        heroTitle: true,
        heroTitleNe: true,
        heroDescription: true,
        heroDescriptionNe: true,
        heroImage: true,

        // About section content
        aboutEyebrow: true,
        aboutEyebrowNe: true,
        aboutTitle: true,
        aboutTitleNe: true,
        aboutDescription: true,
        aboutDescriptionNe: true,
        aboutDescription2: true,
        aboutDescription2Ne: true,
        aboutImage: true,

        // Academics section content
        academicsEyebrow: true,
        academicsEyebrowNe: true,
        academicsTitle: true,
        academicsTitleNe: true,
        academicsDescription: true,
        academicsDescriptionNe: true,

        // Campus Life section content
        campusLifeEyebrow: true,
        campusLifeEyebrowNe: true,
        campusLifeTitle: true,
        campusLifeTitleNe: true,
        campusLifeDescription: true,
        campusLifeDescriptionNe: true,
        campusLifeImage: true,

        // School Values section content
        valuesTitle: true,
        valuesTitleNe: true,
        values: {
          where: {
            isActive: true,
          },
          orderBy: {
            displayOrder: "asc",
          },
          select: {
            id: true,
            title: true,
            titleNe: true,
            description: true,
            descriptionNe: true,
            displayOrder: true,
          },
        },

        // Notices section content
        noticesEyebrow: true,
        noticesEyebrowNe: true,
        noticesTitle: true,
        noticesTitleNe: true,
        noticesDescription: true,
        noticesDescriptionNe: true,

        // Gallery section content
        galleryEyebrow: true,
        galleryEyebrowNe: true,
        galleryTitle: true,
        galleryTitleNe: true,
        galleryDescription: true,
        galleryDescriptionNe: true,

        // Faculty section content
        facultyEyebrow: true,
        facultyEyebrowNe: true,
        facultyTitle: true,
        facultyTitleNe: true,
        facultyDescription: true,
        facultyDescriptionNe: true,

        // Stories section content
        storiesEyebrow: true,
        storiesEyebrowNe: true,
        storiesTitle: true,
        storiesTitleNe: true,
        storiesDescription: true,
        storiesDescriptionNe: true,

        // Events section content
        eventsEyebrow: true,
        eventsEyebrowNe: true,
        eventsTitle: true,
        eventsTitleNe: true,
        eventsDescription: true,
        eventsDescriptionNe: true,

        // Admissions section content
        admissionsEyebrow: true,
        admissionsEyebrowNe: true,
        admissionsTitle: true,
        admissionsTitleNe: true,
        admissionsDescription: true,
        admissionsDescriptionNe: true,
        admissionsFormTitle: true,
        admissionsFormTitleNe: true,
        admissionsFormDescription: true,
        admissionsFormDescriptionNe: true,
        admissionsButtonText: true,
        admissionsButtonTextNe: true,

        // Logo and branding
        logo: true,
        primaryColor: true,
        secondaryColor: true,
        accentColor: true,

        // Contact information
        address: true,
        addressNe: true,
        phone: true,
        email: true,
        website: true,

        // Design configuration
        favicon: true,
        designPreset: true,
        designSettings: true,

        // Social media
        facebookUrl: true,
        instagramUrl: true,
        youtubeUrl: true,
        tiktokUrl: true,

        // Other settings
        mapEmbedUrl: true,
        seoTitle: true,
        seoDescription: true,
      },
    });

    if (!schoolData) {
      return NextResponse.json(
        { error: "School configuration not found." },
        { status: 404 },
      );
    }

    // 3. Format the database data for the existing homepage.
    const config = {
      id: schoolData.id,

      name: {
        en: schoolData.name,
        ne: schoolData.nameNe || schoolData.name,
      },

      tagline: {
        en: schoolData.tagline || "",
        ne: schoolData.taglineNe || schoolData.tagline || "",
      },

      description: {
        en: schoolData.description || "",
        ne: schoolData.descriptionNe || schoolData.description || "",
      },

      footer: {
        description: {
          en: schoolData.footerDescription || "",
          ne:
            schoolData.footerDescriptionNe ||
            schoolData.footerDescription ||
            "",
        },
      },

      hero: {
        eyebrow: {
          en: schoolData.heroEyebrow || "",
          ne: schoolData.heroEyebrowNe || schoolData.heroEyebrow || "",
        },
        title: {
          en: schoolData.heroTitle || "",
          ne: schoolData.heroTitleNe || schoolData.heroTitle || "",
        },
        description: {
          en: schoolData.heroDescription || "",
          ne:
            schoolData.heroDescriptionNe ||
            schoolData.heroDescription ||
            "",
        },
        image: schoolData.heroImage || "",
      },

      about: {
        eyebrow: {
          en: schoolData.aboutEyebrow || "",
          ne: schoolData.aboutEyebrowNe || schoolData.aboutEyebrow || "",
        },
        title: {
          en: schoolData.aboutTitle || "",
          ne: schoolData.aboutTitleNe || schoolData.aboutTitle || "",
        },
        description: {
          en: schoolData.aboutDescription || "",
          ne:
            schoolData.aboutDescriptionNe ||
            schoolData.aboutDescription ||
            "",
        },
        description2: {
          en: schoolData.aboutDescription2 || "",
          ne:
            schoolData.aboutDescription2Ne ||
            schoolData.aboutDescription2 ||
            "",
        },
        image: schoolData.aboutImage || "",
      },

      academics: {
        eyebrow: {
          en: schoolData.academicsEyebrow || "",
          ne:
            schoolData.academicsEyebrowNe ||
            schoolData.academicsEyebrow ||
            "",
        },
        title: {
          en: schoolData.academicsTitle || "",
          ne: schoolData.academicsTitleNe || schoolData.academicsTitle || "",
        },
        description: {
          en: schoolData.academicsDescription || "",
          ne:
            schoolData.academicsDescriptionNe ||
            schoolData.academicsDescription ||
            "",
        },
      },

      campusLife: {
        eyebrow: {
          en: schoolData.campusLifeEyebrow || "",
          ne:
            schoolData.campusLifeEyebrowNe ||
            schoolData.campusLifeEyebrow ||
            "",
        },
        title: {
          en: schoolData.campusLifeTitle || "",
          ne:
            schoolData.campusLifeTitleNe ||
            schoolData.campusLifeTitle ||
            "",
        },
        description: {
          en: schoolData.campusLifeDescription || "",
          ne:
            schoolData.campusLifeDescriptionNe ||
            schoolData.campusLifeDescription ||
            "",
        },
        image: schoolData.campusLifeImage || "",
      },

      valuesSection: {
        title: {
          en: schoolData.valuesTitle || "Our Core Values",
          ne:
            schoolData.valuesTitleNe ||
            schoolData.valuesTitle ||
            "हाम्रा मुख्य मूल्यहरू",
        },
        values: schoolData.values.map((value) => ({
          id: value.id,
          title: {
            en: value.title,
            ne: value.titleNe || value.title,
          },
          description: {
            en: value.description || "",
            ne: value.descriptionNe || value.description || "",
          },
        })),
      },

      noticesSection: {
        eyebrow: {
          en: schoolData.noticesEyebrow || "",
          ne:
            schoolData.noticesEyebrowNe ||
            schoolData.noticesEyebrow ||
            "",
        },
        title: {
          en: schoolData.noticesTitle || "",
          ne: schoolData.noticesTitleNe || schoolData.noticesTitle || "",
        },
        description: {
          en: schoolData.noticesDescription || "",
          ne:
            schoolData.noticesDescriptionNe ||
            schoolData.noticesDescription ||
            "",
        },
      },

      gallerySection: {
        eyebrow: {
          en: schoolData.galleryEyebrow || "",
          ne:
            schoolData.galleryEyebrowNe ||
            schoolData.galleryEyebrow ||
            "",
        },
        title: {
          en: schoolData.galleryTitle || "",
          ne: schoolData.galleryTitleNe || schoolData.galleryTitle || "",
        },
        description: {
          en: schoolData.galleryDescription || "",
          ne:
            schoolData.galleryDescriptionNe ||
            schoolData.galleryDescription ||
            "",
        },
      },

      facultySection: {
        eyebrow: {
          en: schoolData.facultyEyebrow || "",
          ne:
            schoolData.facultyEyebrowNe ||
            schoolData.facultyEyebrow ||
            "",
        },
        title: {
          en: schoolData.facultyTitle || "",
          ne: schoolData.facultyTitleNe || schoolData.facultyTitle || "",
        },
        description: {
          en: schoolData.facultyDescription || "",
          ne:
            schoolData.facultyDescriptionNe ||
            schoolData.facultyDescription ||
            "",
        },
      },

      storiesSection: {
        eyebrow: {
          en: schoolData.storiesEyebrow || "",
          ne:
            schoolData.storiesEyebrowNe ||
            schoolData.storiesEyebrow ||
            "",
        },
        title: {
          en: schoolData.storiesTitle || "",
          ne: schoolData.storiesTitleNe || schoolData.storiesTitle || "",
        },
        description: {
          en: schoolData.storiesDescription || "",
          ne:
            schoolData.storiesDescriptionNe ||
            schoolData.storiesDescription ||
            "",
        },
      },

      eventsSection: {
        eyebrow: {
          en: schoolData.eventsEyebrow || "",
          ne:
            schoolData.eventsEyebrowNe ||
            schoolData.eventsEyebrow ||
            "",
        },
        title: {
          en: schoolData.eventsTitle || "",
          ne: schoolData.eventsTitleNe || schoolData.eventsTitle || "",
        },
        description: {
          en: schoolData.eventsDescription || "",
          ne:
            schoolData.eventsDescriptionNe ||
            schoolData.eventsDescription ||
            "",
        },
      },

      admissionsSection: {
        eyebrow: {
          en: schoolData.admissionsEyebrow || "",
          ne:
            schoolData.admissionsEyebrowNe ||
            schoolData.admissionsEyebrow ||
            "",
        },
        title: {
          en: schoolData.admissionsTitle || "",
          ne:
            schoolData.admissionsTitleNe ||
            schoolData.admissionsTitle ||
            "",
        },
        description: {
          en: schoolData.admissionsDescription || "",
          ne:
            schoolData.admissionsDescriptionNe ||
            schoolData.admissionsDescription ||
            "",
        },
        formTitle: {
          en: schoolData.admissionsFormTitle || "",
          ne:
            schoolData.admissionsFormTitleNe ||
            schoolData.admissionsFormTitle ||
            "",
        },
        formDescription: {
          en: schoolData.admissionsFormDescription || "",
          ne:
            schoolData.admissionsFormDescriptionNe ||
            schoolData.admissionsFormDescription ||
            "",
        },
        buttonText: {
          en: schoolData.admissionsButtonText || "",
          ne:
            schoolData.admissionsButtonTextNe ||
            schoolData.admissionsButtonText ||
            "",
        },
      },

      logo: {
        src: schoolData.logo,
        alt: {
          en: `${schoolData.name} logo`,
          ne: `${schoolData.nameNe || schoolData.name} लोगो`,
        },
      },

      contact: {
        address: {
          en: schoolData.address || "",
          ne: schoolData.addressNe || schoolData.address || "",
        },
        phone: schoolData.phone || "",
        email: schoolData.email || "",
      },

      branding: {
        primary: schoolData.primaryColor,
        secondary: schoolData.secondaryColor,
        accent: schoolData.accentColor,
      },

      // Notices are loaded separately from the public notices API.
      notices: [],

      // Navigation options will become configurable through school settings.
      navigation: {
        about: true,
        academics: true,
        campusLife: true,
        notices: true,
        admissions: true,
      },

      // Website design configuration
      designPreset: schoolData.designPreset || "premium-modern",
      designSettings: schoolData.designSettings,

      website: schoolData.website,
      favicon: schoolData.favicon,

      social: {
        facebook: schoolData.facebookUrl,
        instagram: schoolData.instagramUrl,
        youtube: schoolData.youtubeUrl,
        tiktok: schoolData.tiktokUrl,
      },

      mapEmbedUrl: schoolData.mapEmbedUrl,

      seo: {
        title: schoolData.seoTitle || schoolData.name,
        description:
          schoolData.seoDescription || schoolData.description || "",
      },
    };

    return NextResponse.json(config, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Public school configuration API error:", error);

    return NextResponse.json(
      { error: "Unable to load school configuration." },
      { status: 500 },
    );
  }
}
