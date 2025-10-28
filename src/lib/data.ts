
import type { Thesis, User, Activity, Examiner, Notification, Evaluation } from '@/lib/types';

export const users: User[] = [
  { id: 'user-1', name: 'Aarav Sharma', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/user1/40/40', department: 'Computer Science', prn: 'PRN2021001', joinedYear: 2021, status: 'Active', isVerified: true, thesisId: 'thesis-001', guideId: 'user-2' },
  { id: 'user-2', name: 'Dr. Priya Singh', role: 'Guide', avatarUrl: 'https://picsum.photos/seed/user2/40/40' },
  { id: 'user-3', name: 'Mr. Rajesh Kumar', role: 'Registrar', avatarUrl: 'https://picsum.photos/seed/user3/40/40', email: 'registrar@davangere.edu' },
  { id: 'user-4', name: 'Prof. Anjali Verma', role: 'VC', avatarUrl: 'https://picsum.photos/seed/user4/40/40', email: 'vc@davangere.edu' },
  { id: 'user-7', name: 'Divya Patel', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar4/40/40', department: 'Physics', prn: 'PRN2020014', joinedYear: 2020, status: 'Awarded', isVerified: true, thesisId: 'thesis-002', guideId: 'user-2' },
  { id: 'user-8', name: 'Ravi Mehta', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar7/40/40', department: 'Commerce', prn: 'PRN2019032', joinedYear: 2019, status: 'Dropped', isVerified: true, thesisId: 'thesis-003', guideId: 'user-2' },
  { id: 'user-9', name: 'Chetan Reddy', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar3/40/40', department: 'English', prn: 'PRN2021008', joinedYear: 2021, status: 'Awarded', isVerified: true, thesisId: 'thesis-004', guideId: 'user-2' },
  { id: 'user-10', name: 'Eshan Jain', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar5/40/40', department: 'Management Studies', prn: 'PRN2022011', joinedYear: 2022, status: 'Active', isVerified: true, thesisId: 'thesis-005', guideId: 'user-2' },
  { id: 'user-11', name: 'Bhavna Gupta', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar2/40/40', department: 'Biotechnology', prn: 'PRN2021015', joinedYear: 2021, status: 'Active', isVerified: true, thesisId: 'thesis-006', guideId: 'user-2' },
];

export const examiners: Examiner[] = [
  { id: 'ex-1', name: 'Dr. Alok Mehta', role: 'Examiner', examinerType: 'Internal', department: 'Computer Science', avatarUrl: 'https://picsum.photos/seed/ex1/40/40', institute: 'Davangere University', specialization: 'AI/ML', active: true, verified: true, assignedTheses: ['thesis-001'] },
  { id: 'ex-2', name: 'Dr. Sunita Rao', role: 'Examiner', examinerType: 'External', department: 'Computer Science', avatarUrl: 'https://picsum.photos/seed/ex2/40/40', institute: 'IIT Bombay', specialization: 'Computer Vision', active: true, verified: true, assignedTheses: ['thesis-001'] },
  { id: 'ex-3', name: 'Dr. Vijay Sharma', role: 'Examiner', examinerType: 'Internal', department: 'Biotechnology', avatarUrl: 'https://picsum.photos/seed/ex3/40/40', institute: 'Davangere University', specialization: 'Genomics', active: true, verified: true, assignedTheses: ['thesis-006'] },
  { id: 'ex-4', name: 'Dr. Meera Iyer', role: 'Examiner', examinerType: 'External', department: 'Biotechnology', avatarUrl: 'https://picsum.photos/seed/ex4/40/40', institute: 'IISc Bangalore', specialization: 'Molecular Biology', active: true, verified: true, assignedTheses: ['thesis-006'] },
  { id: 'ex-5', name: 'Dr. Rohan Desai', role: 'Examiner', examinerType: 'Internal', department: 'English', avatarUrl: 'https://picsum.photos/seed/ex5/40/40', institute: 'Davangere University', specialization: 'Post-Colonial Studies', active: true, verified: true, assignedTheses: ['thesis-004'] },
  { id: 'ex-6', name: 'Dr. Kavita Menon', role: 'Examiner', examinerType: 'External', department: 'English', avatarUrl: 'https://picsum.photos/seed/ex6/40/40', institute: 'JNU, Delhi', specialization: 'Modern Literature', active: true, verified: true, assignedTheses: ['thesis-004'] },
  { id: 'ex-7', name: 'Dr. Sameer Joshi', role: 'Examiner', examinerType: 'Internal', department: 'Physics', avatarUrl: 'https://picsum.photos/seed/ex7/40/40', institute: 'Davangere University', specialization: 'Quantum Mechanics', active: true, verified: true, assignedTheses: ['thesis-002'] },
  { id: 'ex-8', name: 'Dr. Neha Reddy', role: 'Examiner', examinerType: 'External', department: 'Physics', avatarUrl: 'https://picsum.photos/seed/ex8/40/40', institute: 'TIFR, Mumbai', specialization: 'Astrophysics', active: true, verified: true, assignedTheses: ['thesis-002'] },
  { id: 'ex-9', name: 'Dr. Arjun Bakshi', role: 'Examiner', examinerType: 'Internal', department: 'Commerce', avatarUrl: 'https://picsum.photos/seed/ex9/40/40', institute: 'Davangere University', specialization: 'Corporate Finance', active: true, verified: true, assignedTheses: ['thesis-003'] },
  { id: 'ex-10', name: 'Dr. Sneha Pillai', role: 'Examiner', examinerType: 'External', department: 'Commerce', avatarUrl: 'https://picsum.photos/seed/ex10/40/40', institute: 'IIM Ahmedabad', specialization: 'Behavioral Economics', active: false, verified: true, assignedTheses: ['thesis-003'] },
];

export const theses: Thesis[] = [
  {
    id: 'thesis-001',
    title: 'Advanced AI in Agriculture',
    scholar: { name: 'Aarav Sharma', avatarUrl: 'https://picsum.photos/seed/scholar1/40/40', id: 'user-1' },
    department: 'Computer Science',
    status: 'With VC',
    submissionDate: '2023-10-26',
    submissionMonth: 'Oct',
    plagiarismScore: 12,
    guide: users.find(u => u.id === 'user-2')!,
    abstract: 'This thesis explores the application of advanced artificial intelligence algorithms to enhance the efficiency and precision of agricultural drones for crop monitoring and management.',
    milestone: 'Synopsis',
    thesisURL: '/mock-thesis-1.pdf',
    plagiarismReportURL: '/mock-plagiarism-1.pdf'
  },
  {
    id: 'thesis-002',
    title: 'Quantum Algorithms for Imaging',
    scholar: { name: 'Divya Patel', avatarUrl: 'https://picsum.photos/seed/scholar4/40/40', id: 'user-7' },
    department: 'Physics',
    status: 'Approved',
    submissionDate: '2023-09-10',
    submissionMonth: 'Sep',
    plagiarismScore: 9,
    guide: { id: 'user-2', name: 'Dr. Priya Singh', role: 'Guide', avatarUrl: ''},
    abstract: 'A study on novel quantum algorithms designed to improve the resolution and efficiency of medical and astronomical imaging techniques.',
    milestone: 'Viva',
    internalExaminer: examiners[6],
    externalExaminer: examiners[7],
    thesisURL: '/mock-thesis-2.pdf',
    plagiarismReportURL: '/mock-plagiarism-2.pdf',
    yearOfAward: 2023
  },
  {
    id: 'thesis-003',
    title: 'Sustainable Finance Models',
    scholar: { name: 'Ravi Mehta', avatarUrl: 'https://picsum.photos/seed/scholar7/40/40', id: 'user-8' },
    department: 'Commerce',
    status: 'Rejected',
    submissionDate: '2023-08-15',
    submissionMonth: 'Aug',
    plagiarismScore: 18,
    guide: { id: 'user-2', name: 'Dr. Priya Singh', role: 'Guide', avatarUrl: ''},
    abstract: 'An analysis of emerging sustainable finance models and their impact on corporate governance and long-term value creation in developing economies.',
    milestone: 'Proposal',
    thesisURL: '/mock-thesis-3.pdf',
    plagiarismReportURL: '/mock-plagiarism-3.pdf'
  },
  {
    id: 'thesis-004',
    title: 'Post-Colonial Narratives in Modern Indian Literature',
    scholar: { name: 'Chetan Reddy', avatarUrl: 'https://picsum.photos/seed/scholar3/40/40', id: 'user-9' },
    department: 'English',
    status: 'Awarded',
    submissionDate: '2023-09-15',
    submissionMonth: 'Sep',
    plagiarismScore: 5,
    guide: users.find(u => u.id === 'user-2')!,
    abstract: 'A critical analysis of post-colonial themes and narrative structures in the works of prominent modern Indian authors, examining the evolution of national identity.',
    milestone: 'Viva',
    internalExaminer: examiners[4],
    externalExaminer: examiners[5],
    thesisURL: '/mock-thesis-4.pdf',
    plagiarismReportURL: '/mock-plagiarism-4.pdf',
    yearOfAward: 2024
  },
  {
    id: 'thesis-005',
    title: 'Renewable Energy Integration in Smart Grids',
    scholar: { name: 'Eshan Jain', avatarUrl: 'https://picsum.photos/seed/scholar5/40/40', id: 'user-10' },
    department: 'Management Studies',
    status: 'With Registrar',
    submissionDate: '2023-10-20',
    submissionMonth: 'Oct',
    plagiarismScore: 10,
    guide: users.find(u => u.id === 'user-2')!,
    abstract: 'This research focuses on the challenges and solutions for integrating large-scale renewable energy sources into existing smart grid infrastructures.',
    milestone: 'Final',
    thesisURL: '/mock-thesis-5.pdf',
    plagiarismReportURL: '/mock-plagiarism-5.pdf'
  },
  {
    id: 'thesis-006',
    title: 'The Genetic Basis of Drought Resistance in Maize',
    scholar: { name: 'Bhavna Gupta', avatarUrl: 'https://picsum.photos/seed/scholar2/40/40', id: 'user-11' },
    department: 'Biotechnology',
    status: 'With VC',
    submissionDate: '2023-10-22',
    submissionMonth: 'Oct',
    plagiarismScore: 8,
    guide: users.find(u => u.id === 'user-2')!,
    abstract: 'An in-depth study into the genetic markers and pathways that contribute to drought resistance in various cultivars of maize, aiming to inform breeding programs.',
    milestone: 'Final',
    thesisURL: '/mock-thesis-6.pdf',
    plagiarismReportURL: '/mock-plagiarism-6.pdf'
  },
];

export const activityLog: Activity[] = [
    { id: 'act-1', user: users.find(u => u.id === 'user-1')!, action: 'Submitted Thesis', timestamp: '2023-10-26T10:00:00Z' },
    { id: 'act-2', user: users.find(u => u.id === 'user-2')!, action: 'Reviewed Synopsis', timestamp: '2023-10-27T14:30:00Z', details: 'Minor revisions suggested for methodology section.' },
    { id: 'act-3', user: users.find(u => u.id === 'user-1')!, action: 'Uploaded Revised Document', timestamp: '2023-10-28T09:00:00Z' },
    { id: 'act-4', user: users.find(u => u.id === 'user-2')!, action: 'Approved and Forwarded to Registrar', timestamp: '2023-10-28T11:00:00Z' },
    { id: 'act-5', user: users.find(u => u.id === 'user-3')!, action: 'Assigned Examiners', timestamp: '2023-10-29T16:00:00Z', details: 'Dr. Mehta (Internal), Dr. Rao (External)' },
];

export const departmentData = [
  // Arts & Humanities
  { name: 'Kannada', total: 25, discipline: 'Arts', chairman: 'Dr. Ravi Prakash', facultyCount: 8, activeScholars: 22 },
  { name: 'English', total: 30, discipline: 'Arts', chairman: 'Dr. Meera Sharma', facultyCount: 10, activeScholars: 28 },
  { name: 'Economics', total: 28, discipline: 'Arts', chairman: 'Dr. Arjun Gupta', facultyCount: 9, activeScholars: 25 },
  { name: 'History', total: 22, discipline: 'Arts', chairman: 'Dr. Sita Devi', facultyCount: 7, activeScholars: 20 },
  { name: 'Political Science', total: 26, discipline: 'Arts', chairman: 'Dr. Vikram Singh', facultyCount: 8, activeScholars: 24 },
  { name: 'Sociology', total: 24, discipline: 'Arts', chairman: 'Dr. Anjali Mehta', facultyCount: 7, activeScholars: 21 },
  { name: 'Urdu', total: 15, discipline: 'Arts', chairman: 'Dr. Imran Khan', facultyCount: 5, activeScholars: 12 },
  { name: 'Criminology and Forensic Science', total: 20, discipline: 'Arts', chairman: 'Dr. Kiran Bedi', facultyCount: 6, activeScholars: 18 },
  { name: 'Psychology', total: 35, discipline: 'Arts', chairman: 'Dr. Mohan Agashe', facultyCount: 11, activeScholars: 30 },
  { name: 'Journalism and Mass Communication', total: 29, discipline: 'Arts', chairman: 'Dr. Nidhi Razdan', facultyCount: 9, activeScholars: 26 },
  { name: 'Yoga Science', total: 18, discipline: 'Arts', chairman: 'Dr. B.K.S. Iyengar', facultyCount: 6, activeScholars: 15 },
  // Science & Technology
  { name: 'Biochemistry', total: 40, discipline: 'Science', chairman: 'Dr. Venkatraman Ramakrishnan', facultyCount: 12, activeScholars: 35 },
  { name: 'Biotechnology', total: 38, discipline: 'Science', chairman: 'Dr. Kiran Mazumdar-Shaw', facultyCount: 11, activeScholars: 33 },
  { name: 'Botany', total: 33, discipline: 'Science', chairman: 'Dr. Jagadish Chandra Bose', facultyCount: 10, activeScholars: 30 },
  { name: 'Chemistry', total: 45, discipline: 'Science', chairman: 'Dr. C.N.R. Rao', facultyCount: 14, activeScholars: 40 },
  { name: 'Computer Science', total: 55, discipline: 'Science', chairman: 'Dr. V. Rajaraman', facultyCount: 16, activeScholars: 50 },
  { name: 'Environmental Science', total: 27, discipline: 'Science', chairman: 'Dr. Sunita Narain', facultyCount: 8, activeScholars: 25 },
  { name: 'Food Technology', total: 23, discipline: 'Science', chairman: 'Dr. V. Prakash', facultyCount: 7, activeScholars: 20 },
  { name: 'Mathematics', total: 48, discipline: 'Science', chairman: 'Dr. S. Ramanujan', facultyCount: 15, activeScholars: 42 },
  { name: 'Microbiology', total: 31, discipline: 'Science', chairman: 'Dr. C. V. Raman', facultyCount: 9, activeScholars: 28 },
  { name: 'Physics', total: 50, discipline: 'Science', chairman: 'Dr. Homi Bhabha', facultyCount: 15, activeScholars: 45 },
  { name: 'Statistics', total: 36, discipline: 'Science', chairman: 'Dr. C.R. Rao', facultyCount: 10, activeScholars: 32 },
  { name: 'Zoology', total: 34, discipline: 'Science', chairman: 'Dr. Salim Ali', facultyCount: 10, activeScholars: 31 },
  // Commerce & Management
  { name: 'Commerce', total: 60, discipline: 'Commerce', chairman: 'Dr. R. K. Laxman', facultyCount: 18, activeScholars: 55 },
  { name: 'Management Studies', total: 58, discipline: 'Commerce', chairman: 'Dr. Verghese Kurien', facultyCount: 17, activeScholars: 52 },
  // Education
  { name: 'Education', total: 42, discipline: 'Education', chairman: 'Dr. Sarvepalli Radhakrishnan', facultyCount: 13, activeScholars: 38 },
  { name: 'Physical Education', total: 39, discipline: 'Education', chairman: 'Dr. P. T. Usha', facultyCount: 12, activeScholars: 35 },
  // Fine Arts
  { name: 'Applied Art', total: 19, discipline: 'Fine Arts', chairman: 'Dr. M.F. Husain', facultyCount: 6, activeScholars: 16 },
  { name: 'Painting', total: 21, discipline: 'Fine Arts', chairman: 'Dr. Raja Ravi Varma', facultyCount: 7, activeScholars: 18 },
  { name: 'Sculpture', total: 17, discipline: 'Fine Arts', chairman: 'Dr. Ramkinkar Baij', facultyCount: 5, activeScholars: 15 },
  { name: 'Animation and Multimedia', total: 28, discipline: 'Fine Arts', chairman: 'Dr. G. Aravindan', facultyCount: 8, activeScholars: 25 },
];


export const departmentOptions = departmentData.map(d => d.name);

export const notifications: Notification[] = [
  {
    id: 'notif-1',
    title: 'Thesis Approved by Guide',
    description: 'Dr. Priya Singh has approved the thesis "Advanced AI in Agricultural Drone Technology" and forwarded it to the Registrar.',
    timestamp: '2023-10-28T11:05:00Z',
    read: false,
  },
  {
    id: 'notif-2',
    title: 'Examiners Assigned',
    description: 'Mr. Rajesh Kumar has assigned examiners for "Post-Colonial Narratives in Modern Indian Literature".',
    timestamp: '2023-10-29T16:10:00Z',
    read: false,
  },
  {
    id: 'notif-3',
    title: 'Evaluation Completed',
    description: 'Evaluation for "Quantum Computing Models for Financial Derivatives" has been completed by examiners.',
    timestamp: '2023-08-05T10:00:00Z',
    read: true,
  },
  {
    id: 'notif-4',
    title: 'VC Final Approval',
    description: 'Prof. Anjali Verma has given the final approval for the thesis "Quantum Computing Models for Financial Derivatives".',
    timestamp: '2023-08-10T18:30:00Z',
    read: true,
  },
  {
    id: 'notif-5',
    title: 'Thesis Approved by Guide',
    description: 'Dr. Priya Singh has approved "The Genetic Basis of Drought Resistance in Maize" and forwarded it to the Registrar.',
    timestamp: '2023-10-27T12:00:00Z',
    read: false,
  },
];

export const evaluations: Evaluation[] = [
    { id: 'eval-1', thesisId: 'thesis-001', examinerId: 'ex-1', reportType: 'Final', submittedOn: '2023-11-15T10:00:00Z', score: 88, fileUrl: '/mock-eval-1.pdf', remarks: 'Excellent work, minor revisions suggested in chapter 3.', status: 'Submitted' },
    { id: 'eval-2', thesisId: 'thesis-002', examinerId: 'ex-7', reportType: 'Final', submittedOn: '2023-09-20T11:00:00Z', score: 92, fileUrl: '/mock-eval-2.pdf', remarks: 'Ready for award.', status: 'Reviewed' },
    { id: 'eval-3', thesisId: 'thesis-004', examinerId: 'ex-5', reportType: 'Final', submittedOn: '2023-09-25T15:00:00Z', score: 85, fileUrl: '/mock-eval-3.pdf', remarks: 'Well-researched, but the conclusion needs to be stronger.', status: 'Submitted' },
     { id: 'eval-4', thesisId: 'thesis-001', examinerId: 'ex-2', reportType: 'Final', submittedOn: '2023-11-16T14:00:00Z', score: 90, fileUrl: '/mock-eval-4.pdf', remarks: 'The work is of high quality and suitable for publication.', status: 'Submitted' },
];
