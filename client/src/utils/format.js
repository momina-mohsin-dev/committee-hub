// 15000 → "Rs. 15,000"
export const formatRs = (amount) =>
  `Rs. ${Number(amount).toLocaleString("en-PK")}`;

// "2027-01-01T00:00:00.000Z" → "Jan 2027"
export const formatMonth = (date) =>
  new Date(date).toLocaleDateString("en-PK", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
// "2026-12-08T10:30:00.000Z" → "8 Dec 2026"
export const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
