/**
 * Background on Kenya's Competency Based Curriculum (CBC). This is public, general information about the
 * national framework, NOT a statement of what Gospel Victory Academy offers. Which stages and learning areas the
 * academy teaches comes from `school.stagesOffered` (to be confirmed).
 */
export interface Stage {
  id: string;
  name: string;
  grades: string;
  blurb: string;
}

export const STAGES: Stage[] = [
  {
    id: 'pre-primary',
    name: 'Pre-Primary',
    grades: 'PP1 and PP2',
    blurb: 'Learning through play, stories, songs and exploration as children begin school.',
  },
  {
    id: 'lower-primary',
    name: 'Lower Primary',
    grades: 'Grades 1 to 3',
    blurb: 'Building the foundations of reading, writing, number and confidence.',
  },
  {
    id: 'upper-primary',
    name: 'Upper Primary',
    grades: 'Grades 4 to 6',
    blurb: 'Growing independence, curiosity and a wider range of learning areas.',
  },
  {
    id: 'junior',
    name: 'Junior School',
    grades: 'Grades 7 to 9',
    blurb: 'Deepening knowledge and beginning to discover strengths and interests.',
  },
  {
    id: 'senior',
    name: 'Senior School',
    grades: 'Grades 10 to 12',
    blurb: 'Choosing a pathway and preparing for further study, training and work.',
  },
];

export interface LearningArea {
  id: string;
  name: string;
  summary: string;
  detail: string;
}

/** General CBC learning areas for upper primary, shown as an illustration until the academy confirms its own list. */
export const LEARNING_AREAS: LearningArea[] = [
  {
    id: 'languages',
    name: 'Languages',
    summary: 'English and Kiswahili',
    detail:
      'Listening, speaking, reading and writing in English and Kiswahili, so learners can express ideas clearly and read with understanding.',
  },
  {
    id: 'maths',
    name: 'Mathematics',
    summary: 'Number, shape, measure and problem solving',
    detail:
      'Learners build number sense and use mathematics to solve everyday problems, working with patterns, measurement, shapes and data.',
  },
  {
    id: 'science',
    name: 'Science and Technology',
    summary: 'Asking questions about the world',
    detail:
      'Observing, testing ideas and making things, with learners linking what they discover to the world around them.',
  },
  {
    id: 'social',
    name: 'Social Studies',
    summary: 'People, places and community',
    detail: 'Understanding our community, our country and our responsibilities as citizens.',
  },
  {
    id: 'agri',
    name: 'Agriculture and Nutrition',
    summary: 'Growing, caring and eating well',
    detail: 'Practical learning about food, caring for plants and animals, and healthy living.',
  },
  {
    id: 'creative',
    name: 'Creative Arts',
    summary: 'Art, music and drama',
    detail: 'Expressing ideas through making, performing and appreciating art, music and drama.',
  },
  {
    id: 'pe',
    name: 'Physical and Health Education',
    summary: 'Moving, playing and staying well',
    detail: 'Developing fitness, teamwork and healthy habits through games and physical activity.',
  },
  {
    id: 're',
    name: 'Religious Education',
    summary: 'Faith, values and character',
    detail: 'Exploring faith and values that shape good character and respect for others.',
  },
];

export const CORE_COMPETENCIES = [
  'Communication and collaboration',
  'Critical thinking and problem solving',
  'Creativity and imagination',
  'Citizenship',
  'Digital literacy',
  'Learning to learn',
  'Self-efficacy',
];

export const PERFORMANCE_LEVELS = [
  { code: 'EE', name: 'Exceeds expectation' },
  { code: 'ME', name: 'Meets expectation' },
  { code: 'AE', name: 'Approaches expectation' },
  { code: 'BE', name: 'Below expectation' },
];
