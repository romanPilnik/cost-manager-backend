// Format costs data into the required report structure
const formatReport = (userid, year, month, costsData) => {
  // Define all possible categories
  const categories = ['food', 'health', 'housing', 'sports', 'education'];

  // Group costs by category
  const groupedCosts = {};
  categories.forEach(cat => {
    groupedCosts[cat] = [];
  });

  // Populate each category with its costs
  costsData.forEach(cost => {
    groupedCosts[cost.category].push({
      sum: cost.sum,
      description: cost.description,
      day: cost.day
    });
  });

  // Create the costs array in the required format
  const costsArray = categories.map(category => {
    return { [category]: groupedCosts[category] };
  });

  // Return the complete report structure
  return {
    userid,
    year,
    month,
    costs: costsArray
  };
};

// Export the function
module.exports = { formatReport };
