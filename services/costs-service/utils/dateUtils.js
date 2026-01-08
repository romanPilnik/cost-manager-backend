// Check if a given month and year are in the past
const isMonthInPast = (year, month) => {
  // Get current date
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  // Check if the year is in the past
  if (year < currentYear) {
    return true;
  }

  // Check if same year but month is in the past
  if (year === currentYear && month < currentMonth) {
    return true;
  }

  // Otherwise, month is current or future
  return false;
};

// Export the function
module.exports = { isMonthInPast };
