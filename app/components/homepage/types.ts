export type Language = "en" | "ne";

export type PublicNotice = {
  id: string;
  title: string;
  titleNe?: string | null;
  description?: string | null;
  descriptionNe?: string | null;
  category?: string | null;
  categoryNe?: string | null;
  image?: string | null;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  date?: string | null;
};

export type PublicEvent = {
  id: string;
  title: string;
  titleNe?: string | null;
  description?: string | null;
  descriptionNe?: string | null;
  location?: string | null;
  locationNe?: string | null;
  image?: string | null;
  startDate: string;
  endDate?: string | null;
};

export type PublicFaculty = {
  id: string;
  name: string;
  nameNe?: string | null;
  position: string;
  positionNe?: string | null;
  qualification?: string | null;
  biography?: string | null;
  photo?: string | null;
};

export type PublicGalleryItem = {
  id: string;
  title: string;
  titleNe?: string | null;
  description?: string | null;
  imageUrl: string;
  category?: string | null;
};

export type PublicStatistic = {
  id: string;
  label: string;
  labelNe?: string | null;
  value: string | number;
  suffix?: string | null;
  icon?: string | null;
};

export type PublicStory = {
  id: string;
  title: string;
  titleNe?: string | null;
  description?: string | null;
  descriptionNe?: string | null;
  videoUrl: string;
  thumbnail?: string | null;
  category?: string | null;
};

export type LightboxImage = {
  src: string;
  alt: string;
};