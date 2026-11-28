const SUBJECT_IMAGES = {
  math: require("../../assets/subjects/math.jpg"),
  english: require("../../assets/subjects/english.jpg"),
  science: require("../../assets/subjects/science.jpg"),
  coding: require("../../assets/subjects/coding.jpg"),
  exam: require("../../assets/subjects/exam.jpg"),
  general: require("../../assets/subjects/general.jpg"),
};

/**
 * Resolves any subject string (e.g. 'Mathematics, Physics' or 'WAEC Prep')
 * to a bundled 1:1 editorial cover illustration.
 */
export function getSubjectCover(subjectText = "") {
  const s = (subjectText || "").toLowerCase();
  if (
    s.includes("code") ||
    s.includes("coding") ||
    s.includes("python") ||
    s.includes("comp") ||
    s.includes("ict") ||
    s.includes("tech") ||
    s.includes("web")
  ) {
    return SUBJECT_IMAGES.coding;
  }
  if (
    s.includes("waec") ||
    s.includes("jamb") ||
    s.includes("neco") ||
    s.includes("igcse") ||
    s.includes("sat") ||
    s.includes("exam") ||
    s.includes("common entrance")
  ) {
    return SUBJECT_IMAGES.exam;
  }
  if (
    s.includes("math") ||
    s.includes("algebra") ||
    s.includes("calc") ||
    s.includes("quant") ||
    s.includes("stat") ||
    s.includes("account") ||
    s.includes("econ")
  ) {
    return SUBJECT_IMAGES.math;
  }
  if (
    s.includes("phys") ||
    s.includes("chem") ||
    s.includes("bio") ||
    s.includes("scien") ||
    s.includes("agric")
  ) {
    return SUBJECT_IMAGES.science;
  }
  if (
    s.includes("eng") ||
    s.includes("lit") ||
    s.includes("phonics") ||
    s.includes("french") ||
    s.includes("yoruba") ||
    s.includes("igbo") ||
    s.includes("hausa") ||
    s.includes("read") ||
    s.includes("writ")
  ) {
    return SUBJECT_IMAGES.english;
  }
  return SUBJECT_IMAGES.general;
}

export const FEATURED_SUBJECT_TILES = [
  { key: "math", title: "Mathematics", tag: "Core & Further", image: SUBJECT_IMAGES.math },
  { key: "coding", title: "Coding & ICT", tag: "Python & Web", image: SUBJECT_IMAGES.coding },
  { key: "science", title: "Sciences", tag: "Physics & Chem", image: SUBJECT_IMAGES.science },
  { key: "english", title: "English & Lit", tag: "Reading & Essays", image: SUBJECT_IMAGES.english },
  { key: "exam", title: "WAEC / JAMB", tag: "Exam Mastery", image: SUBJECT_IMAGES.exam },
  { key: "general", title: "All Subjects", tag: "Primary – SS3", image: SUBJECT_IMAGES.general },
];
