// Exam papers are copyright of each exam board, so the app links to the official free
// download pages instead of copying them. Students can import downloaded PDFs into "My papers".
window.BOARDS = [
  { id: 'AQA', name: 'AQA', levels: 'GCSE, A-level', url: 'https://www.aqa.org.uk/pastpapers',
    note: 'Free. Newest papers may be locked for teachers for a while.' },
  { id: 'Edexcel', name: 'Pearson Edexcel', levels: 'GCSE, IGCSE, A-level', url: 'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html',
    note: 'The latest series is usually teacher-only for 12 months. Older papers are free.' },
  { id: 'OCR', name: 'OCR', levels: 'GCSE, A-level', url: 'https://www.ocr.org.uk/qualifications/past-paper-finder/',
    note: 'Use the past paper finder. Pick qualification, then subject.' },
  { id: 'WJEC', name: 'WJEC (Wales)', levels: 'GCSE, A-level', url: 'https://www.wjec.co.uk/students/past-papers/',
    note: 'Papers and marking schemes for Wales.' },
  { id: 'Eduqas', name: 'Eduqas', levels: 'GCSE, A-level', url: 'https://www.eduqas.co.uk/home/student-support/past-papers/',
    note: 'WJEC\'s England brand. Search by subject.' },
  { id: 'CCEA', name: 'CCEA (Northern Ireland)', levels: 'GCSE, A-level', url: 'https://ccea.org.uk/',
    note: 'Open your subject page, then "Past papers & mark schemes".' },
  { id: 'Cambridge', name: 'Cambridge (CAIE)', levels: 'IGCSE, International A-level', url: 'https://www.cambridgeinternational.org/',
    note: 'Specimen papers are free on each syllabus page.' },
];

window.FREE_SITES = [
  { name: 'Physics & Maths Tutor', url: 'https://www.physicsandmathstutor.com/past-papers/', note: 'Free past papers sorted by topic, plus notes and flashcards. All main boards.' },
  { name: 'BBC Bitesize', url: 'https://www.bbc.co.uk/bitesize', note: 'Free, short, exam-board specific lessons and quizzes.' },
  { name: 'Seneca', url: 'https://senecalearning.com/', note: 'Free bite-size courses with quizzes for most GCSE and A-level subjects.' },
  { name: 'Save My Exams', url: 'https://www.savemyexams.com/', note: 'Revision notes and topic questions. Some content is free.' },
  { name: 'Corbettmaths', url: 'https://corbettmaths.com/', note: 'Free maths videos, worksheets and practice papers.' },
  { name: 'Oak National Academy', url: 'https://www.thenational.academy/', note: 'Free video lessons for GCSE subjects.' },
];

window.SUBJECTS = [
  'Maths', 'Further Maths', 'English Language', 'English Literature', 'Biology', 'Chemistry', 'Physics',
  'Combined Science', 'Computer Science', 'Geography', 'History', 'Religious Studies', 'Psychology',
  'Sociology', 'Business', 'Economics', 'French', 'Spanish', 'German', 'Art & Design', 'Design & Technology',
  'Media Studies', 'Music', 'Physical Education', 'Politics', 'Law', 'Statistics', 'Other',
];

window.LEVELS = [['gcse', 'GCSE'], ['alevel', 'A-level'], ['igcse', 'IGCSE']];
