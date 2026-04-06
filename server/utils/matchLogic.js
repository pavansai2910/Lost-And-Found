const stringSimilarity = require('string-similarity');

/**
 * Calculates a match score between 0 and 1 for two items.
 * Higher score means better match.
 */
const calculateMatchScore = (sourceItem, candidateItem) => {
    let score = 0;
    
    // 1. Name Similarity (Weight: 40%)
    const nameScore = stringSimilarity.compareTwoStrings(
        sourceItem.itemName.toLowerCase(), 
        candidateItem.itemName.toLowerCase()
    );
    score += nameScore * 0.40;
    
    // 2. Location/Zone Similarity (Weight: 30%)
    // If zones match exactly, grant full 30%. Otherwise check exact location text similarity.
    if (sourceItem.zone && candidateItem.zone && sourceItem.zone === candidateItem.zone && sourceItem.zone !== 'Other') {
        score += 0.30;
    } else {
        const locScore = stringSimilarity.compareTwoStrings(
            sourceItem.location.toLowerCase(),
            candidateItem.location.toLowerCase()
        );
        score += locScore * 0.30;
    }
    
    // 3. Description & Tags (Weight: 30%)
    const sourceDescTags = `${sourceItem.description} ${sourceItem.tags.join(' ')}`.toLowerCase();
    const candidateDescTags = `${candidateItem.description} ${candidateItem.tags.join(' ')}`.toLowerCase();
    
    // If both have description/tags
    if (sourceDescTags && candidateDescTags) {
        const descScore = stringSimilarity.compareTwoStrings(sourceDescTags, candidateDescTags);
        score += descScore * 0.30;
    }
    
    return score;
};

module.exports = {
    calculateMatchScore
};
