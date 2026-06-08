/**
 * categorizer.js
 * AI Auto-Categorization utility using keyword matching.
 * Maps common words/phrases in a transaction title to a category.
 */

const CATEGORY_KEYWORDS = {
  Food: [
    'swiggy', 'zomato', 'lunch', 'dinner', 'breakfast', 'restaurant', 'cafe',
    'coffee', 'food', 'meal', 'pizza', 'burger', 'biryani', 'grocery',
    'supermarket', 'vegetables', 'fruits', 'bakery', 'snack', 'dominos',
    'kfc', 'mcdonalds', 'starbucks', 'eat', 'hotel', 'canteen', 'tiffin',
  ],
  Transport: [
    'uber', 'ola', 'petrol', 'diesel', 'fuel', 'bus', 'metro', 'auto',
    'rickshaw', 'taxi', 'train', 'flight', 'airways', 'airline', 'indigo',
    'spicejet', 'irctc', 'ticket', 'parking', 'toll', 'rapido', 'lyft',
  ],
  Shopping: [
    'amazon', 'flipkart', 'myntra', 'meesho', 'clothes', 'shirt', 'shoes',
    'dress', 'jeans', 'fashion', 'mall', 'shop', 'store', 'market',
    'electronics', 'mobile', 'laptop', 'headphones', 'appliance', 'furniture',
    'decor', 'nykaa', 'ajio', 'tata cliq', 'reliance', 'dmart',
  ],
  Entertainment: [
    'netflix', 'prime', 'hotstar', 'spotify', 'youtube', 'movie', 'cinema',
    'pvr', 'inox', 'game', 'gaming', 'playstation', 'xbox', 'steam',
    'subscription', 'concert', 'event', 'show', 'theatre', 'bookmyshow',
    'disney', 'entertainment', 'streaming',
  ],
  Health: [
    'doctor', 'hospital', 'clinic', 'pharmacy', 'medicine', 'medical',
    'health', 'dentist', 'gym', 'fitness', 'yoga', 'lab', 'test',
    'prescription', 'insurance', 'wellness', 'chemist', 'apollo', 'fortis',
    'aiims', 'consultation', 'physiotherapy',
  ],
  Education: [
    'udemy', 'coursera', 'college', 'school', 'tuition', 'fees', 'books',
    'course', 'class', 'training', 'certification', 'degree', 'university',
    'study', 'workshop', 'seminar', 'education', 'tutorial', 'skillshare',
    'linkedin learning', 'edx', 'bootcamp', 'library',
  ],
  Salary: [
    'salary', 'paycheck', 'payroll', 'wages', 'stipend', 'monthly salary',
    'pay', 'compensation', 'ctc', 'bonus', 'increment', 'appraisal', 'hike',
  ],
  Freelance: [
    'freelance', 'upwork', 'fiverr', 'project', 'client', 'consulting',
    'contract', 'invoice', 'payment received', 'gig', 'part time', 'side hustle',
    'commission', 'referral', 'affiliate',
  ],
};

/**
 * Suggests a category based on keywords found in the title.
 * @param {string} title - The transaction title to analyze
 * @returns {string} - The matched category or 'Other' if no match
 */
export const suggestCategory = (title) => {
  if (!title || typeof title !== 'string') return 'Other';

  const lowerTitle = title.toLowerCase().trim();

  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lowerTitle.includes(keyword.toLowerCase())) {
        return category;
      }
    }
  }

  return 'Other';
};

/**
 * All available categories
 */
export const ALL_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Salary',
  'Freelance',
  'Other',
];

/**
 * Categories relevant for expenses only
 */
export const EXPENSE_CATEGORIES = [
  'Food',
  'Transport',
  'Shopping',
  'Entertainment',
  'Health',
  'Education',
  'Other',
];

/**
 * Categories relevant for income only
 */
export const INCOME_CATEGORIES = ['Salary', 'Freelance', 'Other'];
