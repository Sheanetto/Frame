// =======================================
// EDIT THIS FILE to change the video or chapters.
// Keep the times in order. { sub: true } puts a chapter
// inside the main chapter above it.
// =======================================

const VIDEO = "video.mp4";
const TITLE = "HRMIS-ePAYS Extension";

const CHAPTER_GROUPS = [
  {
    title: "Payroll Preparation",
    chapters: [
      { time: "00:00", name: "Introduction" },
      { time: "00:46", name: "Regular Payroll" },
      { time: "06:49", name: "Payroll Register", sub: true },
      { time: "07:15", name: "Obligation Request", sub: true },
      { time: "07:25", name: "Editing", sub: true },
      { time: "08:00", name: "Payroll Viewing Page", sub: true },
      { time: "08:20", name: "Salary Differential" },
      { time: "11:31", name: "Cancel Payroll", sub: true },
      { time: "12:10", name: "Overtime Payroll" },
      { time: "15:02", name: "Special Earnings" },
      { time: "16:08", name: "Special Earnings - Edit", sub: true },
      { time: "16:52", name: "Special Earnings - Delete", sub: true },
      { time: "17:20", name: "Special Payroll" }
    ]
  },
  {
    title: "Payroll Signing",
    chapters: [
      { time: "19:36", name: "Administrative Officer" },
      { time: "21:04", name: "Department Head" },
      { time: "22:09", name: "Assistant City Administrator" },
      { time: "23:00", name: "Budget Control Officer" },
      { time: "24:05", name: "Budget Officer" }
    ]
  },
  {
    title: "Payroll Verification",
    chapters: [
      { time: "24:52", name: "Payroll Verification" },
      { time: "26:10", name: "Closing" }
    ]
  }
];
