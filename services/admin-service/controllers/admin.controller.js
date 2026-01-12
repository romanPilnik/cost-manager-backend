// Get developer team information
exports.getAbout = async (req, res) => {
  try {
    // Hardcoded team members array
    const teamMembers = [
      {
        first_name: 'Roman',
        last_name: 'Pilnik'
      },
      {
        first_name: 'Tomer',
        last_name: 'Biton'
      },
      {
        first_name: 'Ben',
        last_name: 'Letai'
      }
    ];

    // Return team members as JSON array
    res.json(teamMembers);
  } catch (error) {
    // Return error in standard format
    res.status(500).json({
      id: 'ABOUT_FETCH_ERROR',
      message: `Failed to fetch team information: ${error.message}`
    });
  }
};
