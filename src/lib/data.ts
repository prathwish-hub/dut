
import type { Thesis, User, Activity, Examiner, Notification } from '@/lib/types';

export const users: User[] = [
  { id: 'user-1', name: 'Aarav Sharma', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/user1/40/40', department: 'Computer Science', prn: 'PRN2021001', joinedYear: 2021, status: 'Under Review', isVerified: true, thesisId: 'thesis-001' },
  { id: 'user-2', name: 'Dr. Priya Singh', role: 'Guide', avatarUrl: 'https://picsum.photos/seed/user2/40/40' },
  { id: 'user-3', name: 'Mr. Rajesh Kumar', role: 'Registrar', avatarUrl: 'https://picsum.photos/seed/user3/40/40', email: 'registrar@davangere.edu' },
  { id: 'user-4', name: 'Prof. Anjali Verma', role: 'VC', avatarUrl: 'https://picsum.photos/seed/user4/40/40', email: 'vc@davangere.edu' },
  { id: 'user-5', name: 'Dr. Neha Bhatia', role: 'Guide', avatarUrl: 'https://picsum.photos/seed/user5/40/40' },
  { id: 'user-6', name: 'Dr. Kiran Rao', role: 'Guide', avatarUrl: 'https://picsum.photos/seed/user6/40/40' },
  { id: 'user-7', name: 'Divya Patel', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar4/40/40', department: 'Physics', prn: 'PRN2020002', joinedYear: 2020, status: 'Awarded', isVerified: true, thesisId: 'thesis-002' },
  { id: 'user-8', name: 'Ravi Mehta', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar7/40/40', department: 'Commerce', prn: 'PRN2019003', joinedYear: 2019, status: 'Active', isVerified: true, thesisId: 'thesis-003' },
  { id: 'user-9', name: 'Chetan Reddy', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar3/40/40', department: 'English', prn: 'PRN2022004', joinedYear: 2022, status: 'Under Review', isVerified: false, thesisId: 'thesis-004' },
  { id: 'user-10', name: 'Eshan Jain', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar5/40/40', department: 'Management Studies', prn: 'PRN2021005', joinedYear: 2021, status: 'Active', isVerified: true, thesisId: 'thesis-005' },
  { id: 'user-11', name: 'Bhavna Gupta', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/scholar2/40/40', department: 'Biotechnology', prn: 'PRN2022006', joinedYear: 2022, status: 'Under Review', isVerified: false, thesisId: 'thesis-006' },
];

export const examiners: Examiner[] = [
  { id: 'ex-1', name: 'Dr. Alok Mehta', role: 'Internal Examiner', department: 'Computer Science', avatarUrl: 'https://picsum.photos/seed/ex1/40/40' },
  { id: 'ex-2', name: 'Dr. Sunita Rao', role: 'External Examiner', department: 'Computer Science', avatarUrl: 'https://picsum.photos/seed/ex2/40/40' },
  { id: 'ex-3', name: 'Dr. Vijay Sharma', role: 'Internal Examiner', department: 'Biotechnology', avatarUrl: 'https://picsum.photos/seed/ex3/40/40' },
  { id: 'ex-4', name: 'Dr. Meera Iyer', role: 'External Examiner', department: 'Biotechnology', avatarUrl: 'https://picsum.photos/seed/ex4/40/40' },
  { id: 'ex-5', name: 'Dr. Rohan Desai', role: 'Internal Examiner', department: 'English', avatarUrl: 'https://picsum.photos/seed/ex5/40/40' },
  { id: 'ex-6', name: 'Dr. Kavita Menon', role: 'External Examiner', department: 'English', avatarUrl: 'https://picsum.photos/seed/ex6/40/40' },
  { id: 'ex-7', name: 'Dr. Sameer Joshi', role: 'Internal Examiner', department: 'Economics', avatarUrl: 'https://picsum.photos/seed/ex7/40/40' },
  { id: 'ex-8', name: 'Dr. Neha Reddy', role: 'External Examiner', department: 'Economics', avatarUrl: 'https://picsum.photos/seed/ex8/40/40' },
  { id: 'ex-9', name: 'Dr. Arjun Bakshi', role: 'Internal Examiner', department: 'Management Studies', avatarUrl: 'https://picsum.photos/seed/ex9/40/40' },
  { id: 'ex-10', name: 'Dr. Sneha Pillai', role: 'External Examiner', department: 'Management Studies', avatarUrl: 'https://picsum.photos/seed/ex10/40/40' },
];

export const theses: Thesis[] = [
  {
    id: 'thesis-001',
    title: 'Advanced AI in Agriculture',
    scholar: { name: 'Aarav Sharma', avatarUrl: 'https://picsum.photos/seed/scholar1/40/40' },
    department: 'Computer Science',
    status: 'With VC',
    submissionDate: '2023-10-26',
    submissionMonth: 'Oct',
    plagiarismScore: 12,
    guide: users.find(u => u.name === 'Dr. Priya Singh')!,
    abstract: 'This thesis explores the application of advanced artificial intelligence algorithms to enhance the efficiency and precision of agricultural drones for crop monitoring and management.',
    milestone: 'Synopsis',
    thesisURL: '/mock-thesis-1.pdf',
    plagiarismReportURL: '/mock-plagiarism-1.pdf'
  },
  {
    id: 'thesis-002',
    title: 'Quantum Algorithms for Imaging',
    scholar: { name: 'Divya Patel', avatarUrl: 'https://picsum.photos/seed/scholar4/40/40' },
    department: 'Physics',
    status: 'Approved',
    submissionDate: '2023-09-10',
    submissionMonth: 'Sep',
    plagiarismScore: 9,
    guide: users.find(u => u.name === 'Dr. Neha Bhatia')!,
    abstract: 'A study on novel quantum algorithms designed to improve the resolution and efficiency of medical and astronomical imaging techniques.',
    milestone: 'Viva',
    internalExaminer: examiners[2],
    externalExaminer: examiners[3],
    thesisURL: '/mock-thesis-2.pdf',
    plagiarismReportURL: '/mock-plagiarism-2.pdf'
  },
  {
    id: 'thesis-003',
    title: 'Sustainable Finance Models',
    scholar: { name: 'Ravi Mehta', avatarUrl: 'https://picsum.photos/seed/scholar7/40/40' },
    department: 'Commerce',
    status: 'Rejected',
    submissionDate: '2023-08-15',
    submissionMonth: 'Aug',
    plagiarismScore: 18,
    guide: users.find(u => u.name === 'Dr. Kiran Rao')!,
    abstract: 'An analysis of emerging sustainable finance models and their impact on corporate governance and long-term value creation in developing economies.',
    milestone: 'Proposal',
    thesisURL: '/mock-thesis-3.pdf',
    plagiarismReportURL: '/mock-plagiarism-3.pdf'
  },
  {
    id: 'thesis-004',
    title: 'Post-Colonial Narratives in Modern Indian Literature',
    scholar: { name: 'Chetan Reddy', avatarUrl: 'https://picsum.photos/seed/scholar3/40/40' },
    department: 'English',
    status: 'Evaluation Completed',
    submissionDate: '2023-09-15',
    submissionMonth: 'Sep',
    plagiarismScore: 5,
    guide: users.find(u => u.id === 'user-2')!,
    abstract: 'A critical analysis of post-colonial themes and narrative structures in the works of prominent modern Indian authors, examining the evolution of national identity.',
    milestone: 'Viva',
    internalExaminer: examiners[4],
    externalExaminer: examiners[5],
    thesisURL: '/mock-thesis-4.pdf',
    plagiarismReportURL: '/mock-plagiarism-4.pdf'
  },
  {
    id: 'thesis-005',
    title: 'Renewable Energy Integration in Smart Grids',
    scholar: { name: 'Eshan Jain', avatarUrl: 'https://picsum.photos/seed/scholar5/40/40' },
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
    scholar: { name: 'Bhavna Gupta', avatarUrl: 'https://picsum.photos/seed/scholar2/40/40' },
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
    { id: 'act-1', user: users[0], action: 'Submitted Thesis', timestamp: '2023-10-26T10:00:00Z' },
    { id: 'act-2', user: users[1], action: 'Reviewed Synopsis', timestamp: '2023-10-27T14:30:00Z', details: 'Minor revisions suggested for methodology section.' },
    { id: 'act-3', user: users[0], action: 'Uploaded Revised Document', timestamp: '2023-10-28T09:00:00Z' },
    { id: 'act-4', user: users[1], action: 'Approved and Forwarded to Registrar', timestamp: '2023-10-28T11:00:00Z' },
    { id: 'act-5', user: users[2], action: 'Assigned Examiners', timestamp: '2023-10-29T16:00:00Z', details: 'Dr. Mehta (Internal), Dr. Rao (External)' },
];

export const departmentData = [
  // Arts & Humanities
  { name: 'Kannada', total: 25, discipline: 'Arts', chairman: 'Dr. Ravi Prakash' },
  { name: 'English', total: 30, discipline: 'Arts', chairman: 'Dr. Meera Sharma' },
  { name: 'Economics', total: 28, discipline: 'Arts', chairman: 'Dr. Arjun Gupta' },
  { name: 'History', total: 22, discipline: 'Arts', chairman: 'Dr. Sita Devi' },
  { name: 'Political Science', total: 26, discipline: 'Arts', chairman: 'Dr. Vikram Singh' },
  { name: 'Sociology', total: 24, discipline: 'Arts', chairman: 'Dr. Anjali Mehta' },
  { name: 'Urdu', total: 15, discipline: 'Arts', chairman: 'Dr. Imran Khan' },
  { name: 'Criminology and Forensic Science', total: 20, discipline: 'Arts', chairman: 'Dr. Kiran Bedi' },
  { name: 'Psychology', total: 35, discipline: 'Arts', chairman: 'Dr. Mohan Agashe' },
  { name: 'Journalism and Mass Communication', total: 29, discipline: 'Arts', chairman: 'Dr. Nidhi Razdan' },
  { name: 'Yoga Science', total: 18, discipline: 'Arts', chairman: 'Dr. B.K.S. Iyengar' },
  // Science & Technology
  { name: 'Biochemistry', total: 40, discipline: 'Science', chairman: 'Dr. Venkatraman Ramakrishnan' },
  { name: 'Biotechnology', total: 38, discipline: 'Science', chairman: 'Dr. Kiran Mazumdar-Shaw' },
  { name: 'Botany', total: 33, discipline: 'Science', chairman: 'Dr. Jagadish Chandra Bose' },
  { name: 'Chemistry', total: 45, discipline: 'Science', chairman: 'Dr. C.N.R. Rao' },
  { name: 'Computer Science', total: 55, discipline: 'Science', chairman: 'Dr. V. Rajaraman' },
  { name: 'Environmental Science', total: 27, discipline: 'Science', chairman: 'Dr. Sunita Narain' },
  { name: 'Food Technology', total: 23, discipline: 'Science', chairman: 'Dr. V. Prakash' },
  { name: 'Mathematics', total: 48, discipline: 'Science', chairman: 'Dr. S. Ramanujan' },
  { name: 'Microbiology', total: 31, discipline: 'Science', chairman: 'Dr. C. V. Raman' },
  { name: 'Physics', total: 50, discipline: 'Science', chairman: 'Dr. Homi Bhabha' },
  { name: 'Statistics', total: 36, discipline: 'Science', chairman: 'Dr. C.R. Rao' },
  { name: 'Zoology', total: 34, discipline: 'Science', chairman: 'Dr. Salim Ali' },
  // Commerce & Management
  { name: 'Commerce', total: 60, discipline: 'Commerce', chairman: 'Dr. R. K. Laxman' },
  { name: 'Management Studies', total: 58, discipline: 'Commerce', chairman: 'Dr. Verghese Kurien' },
  // Education
  { name: 'Education', total: 42, discipline: 'Education', chairman: 'Dr. Sarvepalli Radhakrishnan' },
  { name: 'Physical Education', total: 39, discipline: 'Education', chairman: 'Dr. P. T. Usha' },
  // Fine Arts
  { name: 'Applied Art', total: 19, discipline: 'Fine Arts', chairman: 'Dr. M.F. Husain' },
  { name: 'Painting', total: 21, discipline: 'Fine Arts', chairman: 'Dr. Raja Ravi Varma' },
  { name: 'Sculpture', total: 17, discipline: 'Fine Arts', chairman: 'Dr. Ramkinkar Baij' },
  { name: 'Animation and Multimedia', total: 28, discipline: 'Fine Arts', chairman: 'Dr. G. Aravindan' },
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
