// MY CASE - general facts. Made up for practice. Addresses are broken with [.] on purpose: never open them.
window.EVIDENCE = window.EVIDENCE || {};
window.EVIDENCE.case = {
  id: "INC-4471",
  company: "Falkenstein Automotive",
  companyNote: "a made-up car-parts company in Stuttgart, Germany",
  employee: "m.weber",
  practiceNote: "Practice case. Falkenstein Automotive, m.weber and every event here are made up.",
  // The case has no calendar date, so we say Day 1 and Day 2 (midnight in between).
  alarm: { day: 2, time: "02:14" },
  lawHours: 72,
  lawText: "From the moment the company knows, it has 72 hours to tell the data protection authority.",
  // Company's own domain: from the link on screen in the email (intranet.falkenstein-automotive[.]de).
  companyDomain: "falkenstein-automotive[.]de",
  intruderAddress: "185.220.101[.]47",
  badFileOrdersAddress: "update-check[.]ru",
  // Map positions (degrees north, degrees east)
  places: {
    Stuttgart: { lat: 48.78, lon: 9.18 },
    Rotterdam: { lat: 51.92, lon: 4.48 }
  }
};
