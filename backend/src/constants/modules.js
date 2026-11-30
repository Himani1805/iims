/** Academic module keys (must stay in sync with frontend Academic.js endPoints). */
export const ACADEMIC_MODULES = new Set([
  "pretimetable",
  "ttcourselist",
  "studymaterialmapping",
  "studymaterial",
  "viewtimetable",
  "timetable",
  "studentattendanceregister",
  "sessionplan",
  "schooltimetable",
  "setupschoolreport",
  "tutcoursebatches",
  "coursebatches",
  "coursefeedbackquestion",
  "slowfastlearner",
  "roomtimetable",
  "alternativearrangement",
  "syllabustopiclist",
  "courseassignment",
  "bulkattendance",
]);

export function isAcademicModule(moduleKey) {
  return ACADEMIC_MODULES.has(String(moduleKey || "").toLowerCase());
}
