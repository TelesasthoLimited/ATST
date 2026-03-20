export const SITE_CONTENT_KEY = "smartschool-site-content-v1";
export const CONTACT_STORAGE_KEY = "smartschool-public-contact-v1";
export const APPLICATION_STORAGE_KEY = "smartschool-public-application-v1";

const logoUrl = "https://at-taqwa.school/public//images/logo.jpeg";
const heroImageUrl = "https://at-taqwa.school/public//images/header.png";
const aboutImageUrl = "https://at-taqwa.school/public//images/about.png";
const prospectusPdf = "https://at-taqwa.school/public/upload/At-Taqwa%20School%20and%20Tahfeez%20Propectus%20(Mamun%20v3).pdf";
const prospectusImage = "https://at-taqwa.school/public/upload/prospectus.jpg";
const mapQr = "https://at-taqwa.school/public//images/location.png";
const chairmanImage = "https://at-taqwa.school/public//upload/1755280811.jpeg";
const principalImage = "https://at-taqwa.school/public//upload/1773339375.jpeg";

export const defaultSiteContent = {
  topStrip: {
    breakingNews: "Amendment of Holiday Notice",
    helpline: "+8801946247247"
  },
  branding: {
    name: "At-Taqwa School and Tahfeez",
    tagline: "Cambridge and Islamic Curriculum",
    logoUrl,
    website: "https://at-taqwa.school"
  },
  hero: {
    badge: "Assalamu'alaikum",
    title: "Welcome to At-Taqwa School and Tahfeez (ATST)",
    description: "A prestigious institution that seamlessly blends Cambridge and Islamic curriculums, crafted by esteemed scholars to offer a unique educational experience.",
    primaryLabel: "Apply for Admission",
    secondaryLabel: "Open Login Page",
    imageUrl: heroImageUrl
  },
  stats: [
    { value: "British + Islamic", label: "Integrated dual-focus curriculum" },
    { value: "20 Acre Campus", label: "Institutional growth beyond the city campus" },
    { value: "30 Para Hifz", label: "Spiritual growth with disciplined memorization" }
  ],
  about: {
    imageUrl: aboutImageUrl,
    title: "About Us",
    headline: "Elevating Islamic Excellence",
    paragraphs: [
      "At-Taqwa School and Tahfeez (ATST) is a pioneering educational institution dedicated to cultivating balanced, visionary individuals who thrive academically while remaining firmly rooted in Islamic values.",
      "We combine the best of the British and Middle Eastern curriculums, curated by renowned scholars, to offer a world-class learning experience for Taqwaians.",
      "We perceive Islam as an all-encompassing way of life and regard the pursuit of knowledge as essential for worldly and spiritual advancement."
    ],
    bullets: [
      "Islamic Values and Modern Education",
      "Spiritual and Intellectual Development",
      "Ethical, Cultural, and Essential Life Skills"
    ],
    vision: "Elevating Islamic Excellence through a balanced model of faith, knowledge, and leadership.",
    mission: [
      "To nurture students who achieve academic distinction, personal integrity, and spiritual consciousness.",
      "To inspire commitment to family, society, and nation.",
      "To foster leaders grounded in Islamic values and equipped to make a global impact."
    ]
  },
  specialties: [
    { title: "30 Para Hifz Program", image: "https://at-taqwa.school/public//images/hihz.jpeg", copy: "Structured memorization support with spiritual mentoring and discipline." },
    { title: "British Cambridge Curriculum", image: "https://at-taqwa.school/public//images/cambridge12.png", copy: "International academic foundations blended with local care and guidance." },
    { title: "Arabic Language", image: "https://at-taqwa.school/public//images/arabic_language.jpeg", copy: "Language development that strengthens access to Islamic texts and global communication." },
    { title: "Life Oriented Islamic Knowledge", image: "https://at-taqwa.school/public//images/life_knowlede.JPG", copy: "Practical Islamic education that shapes character, ethics, and daily living." }
  ],
  chairman: {
    title: "Message from the Chairman",
    imageUrl: chairmanImage,
    name: "Dr. Mohammad Nure Alam",
    role: "Associate Professor, University of Dhaka and Chairman, At-Taqwa School and Tahfeez",
    paragraphs: [
      "At-Taqwa School and Tahfeez was founded to raise a generation that excels both academically and spiritually.",
      "We believe authentic Islamic education must develop intellect, discipline, ethics, and social responsibility together.",
      "Our aspiration is to nurture Taqwaians who serve family, society, and humanity with sincerity, knowledge, and faith."
    ]
  },
  principal: {
    title: "Message from the Principal",
    imageUrl: principalImage,
    name: "Dr. Md Abul Kalam Azad",
    role: "Principal, At-Taqwa School and Tahfeez",
    paragraphs: [
      "At-Taqwa School and Tahfeez represents a unique model of Islamic education that combines the British Cambridge curriculum with comprehensive Islamic studies and Tahfeezul Qur'an.",
      "Education here goes beyond textbooks and focuses on leadership, communication, responsibility, and service.",
      "With sincere partnership among directors, teachers, parents, and pupils, we aim to establish At-Taqwa as a globally respected standard of faith-based education."
    ]
  },
  notices: [
    {
      id: "notice-163",
      title: "Amendment of Holiday Notice",
      category: "Notice",
      date: "2026-03-10 16:34",
      summary: "Updated Ramadan, Eid-ul-Fitr, and Victory Day holiday arrangement for students and guardians.",
      image: "https://at-taqwa.school/public//images/notice_test/WhatsApp%20Image%202026-03-05%20at%209.41.57%20PM.jpg",
      topScroll: "Yes",
      status: "Active"
    },
    {
      id: "notice-161",
      title: "Recruitment Notic3",
      category: "Notice",
      date: "2025-08-14 00:04",
      summary: "Recruitment-related public notice as listed in the live notice administration panel.",
      image: "",
      topScroll: "Yes",
      status: "Active"
    }
  ],
  newsEvents: [
    {
      id: "news-162",
      title: "Notice",
      category: "News-Events",
      date: "2025-08-16 15:09",
      summary: "News and event item managed from the same event and notice admin section.",
      image: "https://at-taqwa.school/public//upload/Gallery/training.jpg",
      status: "Active"
    },
    {
      id: "news-tour",
      title: "Study Tour 2026",
      category: "News-Events",
      date: "2026-01-01",
      summary: "An exploratory learning journey focused on collaboration, observation, and experiential education.",
      image: "https://at-taqwa.school/public//images/Study_Tour_2026/1%20(2).jpg",
      status: "Active"
    }
  ],
  faculties: [
    { name: "Talha Patoary", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/Talha%20Patoary.jpg" },
    { name: "Rafiqul Islam", role: "Assistant Principal", image: "https://at-taqwa.school/public//images/Teacher/Rafiqul%20Islam.jpg" },
    { name: "Hafez Md Salman Jonaid", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/hafez%20Salman.jpg" },
    { name: "Sayeeda Shohani", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/15.jpg" },
    { name: "Nusrat Shahnaz", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/16.jpg" },
    { name: "Rahima Akter", role: "Senior Teacher", image: "https://at-taqwa.school/public//images/Teacher/10.jpg" },
    { name: "Nilyma Akther", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/13.jpg" },
    { name: "Farzana Akter", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/18.jpg" },
    { name: "Fahima Akter", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/17.jpg" },
    { name: "Sumaiya Akter Sewli", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/2.jpg" },
    { name: "Nuzhat Tasnim Nafi", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/14.jpg" },
    { name: "Aysha Akther Jabin", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/11.jpg" },
    { name: "Shamsun Nahar Tania", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/12.jpg" },
    { name: "Mohammad Jaied Hasan", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/7.jpg" },
    { name: "Anas bin Mohsin", role: "Assistant Teacher", image: "https://at-taqwa.school/public//images/Teacher/8.jpg" }
  ],
  galleryCategories: [
    { name: "External Events", cover: "/images/Study Tour 2023/rsz_1_20_1.jpg", status: "Active" },
    { name: "Training", cover: "/upload/Gallery/training.jpg", status: "Active" }
  ],
  galleryItems: [
    { title: "Study Tour 2026", category: "External Events", type: "Photo", image: "https://at-taqwa.school/public//images/Study_Tour_2026/1%20(2).jpg", status: "Active" },
    { title: "Teachers' Training", category: "Training", type: "Photo", image: "https://at-taqwa.school/public//upload/Gallery/speedtraining/WhatsApp%20Image%202025-08-11%20at%202.17.16%20PM%20(1).jpg", status: "Active" }
  ],
  admission: {
    prospectusTitle: "Prospectus-2022",
    prospectusPdf,
    prospectusImage,
    instructions: [
      "Click Apply Now for your desired class for admission.",
      "Download the admission form and admit card, then print from the website.",
      "Appear for the admission test on the notified date.",
      "Qualified applicants complete fee payment through bank, bKash, or the school front desk.",
      "You receive admission confirmation by SMS or email."
    ],
    programs: [
      { level: "Play to KG", seats: "Available", note: "Early childhood foundation with age-appropriate thematic learning." },
      { level: "Class 1", seats: "Available", note: "Balanced academic and Islamic development entry point." },
      { level: "Class 2", seats: "Available", note: "Language, math, tarbiyah, and life-skill integrated learning." },
      { level: "Class 3", seats: "Available", note: "Growing independence, curiosity, and communication competence." },
      { level: "Class 4", seats: "Limited", note: "Academic rigor with character development and leadership habits." },
      { level: "Class 5", seats: "Limited", note: "Preparation for higher-level challenge with strong guidance." }
    ]
  },
  contact: {
    address: "Plot 3465-66, Road # 13/A, M-Block Bashundhara residential Area, Dhaka-1229",
    phone: "+880-1946-247-247",
    email: "tistbashundhara@gmail.com",
    website: "https://at-taqwa.school",
    qrUrl: mapQr
  },
  footer: {
    quote: "And those who strive for Us, We will surely guide them to Our ways. And indeed, Allah is with the doers of good.",
    verse: "Surah Al-Ankabut (29:69)"
  },
  adminModules: [
    "Pages",
    "Event and Notice",
    "Gallery",
    "Gallery Category",
    "Prospectus",
    "Admission Management",
    "Settings",
    "Menu"
  ]
};

export function loadSiteContent() {
  try {
    const raw = localStorage.getItem(SITE_CONTENT_KEY);
    return raw ? JSON.parse(raw) : defaultSiteContent;
  } catch {
    return defaultSiteContent;
  }
}

export function persistSiteContent(siteContent) {
  localStorage.setItem(SITE_CONTENT_KEY, JSON.stringify(siteContent));
}
