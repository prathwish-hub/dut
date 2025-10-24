import type { Thesis, User, Activity } from '@/lib/types';

export const users: User[] = [
  { id: 'user-1', name: 'Aarav Sharma', role: 'Scholar', avatarUrl: 'https://picsum.photos/seed/user1/40/40' },
  { id: 'user-2', name: 'Dr. Priya Singh', role: 'Guide', avatarUrl: 'https://picsum.photos/seed/user2/40/40' },
  { id: 'user-3', name: 'Mr. Rajesh Kumar', role: 'Registrar', avatarUrl: 'https://picsum.photos/seed/user3/40/40' },
  { id: 'user-4', name: 'Prof. Anjali Verma', role: 'VC', avatarUrl: 'https://picsum.photos/seed/user4/40/40' },
];

export const theses: Thesis[] = [
  {
    id: 'thesis-001',
    title: 'Advanced AI in Agricultural Drone Technology',
    scholar: { name: 'Aarav Sharma', avatarUrl: 'https://picsum.photos/seed/scholar1/40/40' },
    department: 'Computer Science',
    status: 'With Guide',
    submissionDate: '2023-10-26',
    plagiarismScore: 12,
    guide: users[1],
    abstract: 'This thesis explores the application of advanced artificial intelligence algorithms to enhance the efficiency and precision of agricultural drones for crop monitoring and management.',
    milestone: 'Synopsis',
  },
  {
    id: 'thesis-002',
    title: 'The Genetic Basis of Drought Resistance in Maize',
    scholar: { name: 'Bhavna Gupta', avatarUrl: 'https://picsum.photos/seed/scholar2/40/40' },
    department: 'Biotechnology',
    status: 'With Registrar',
    submissionDate: '2023-10-22',
    plagiarismScore: 8,
    guide: users[1],
    abstract: 'An in-depth study into the genetic markers and pathways that contribute to drought resistance in various cultivars of maize, aiming to inform breeding programs.',
    milestone: 'Final',
  },
  {
    id: 'thesis-003',
    title: 'Post-Colonial Narratives in Modern Indian Literature',
    scholar: { name: 'Chetan Reddy', avatarUrl: 'https://picsum.photos/seed/scholar3/40/40' },
    department: 'English Literature',
    status: 'Approved',
    submissionDate: '2023-09-15',
    plagiarismScore: 5,
    guide: users[1],
    abstract: 'A critical analysis of post-colonial themes and narrative structures in the works of prominent modern Indian authors, examining the evolution of national identity.',
    milestone: 'Viva',
  },
  {
    id: 'thesis-004',
    title: 'High-Frequency Trading Algorithms and Market Stability',
    scholar: { name: 'Divya Patel', avatarUrl: 'https://picsum.photos/seed/scholar4/40/40' },
    department: 'Economics',
    status: 'Rejected',
    submissionDate: '2023-10-18',
    plagiarismScore: 25,
    guide: users[1],
    abstract: 'Investigating the impact of high-frequency trading algorithms on stock market volatility and stability, with a focus on regulatory implications.',
    milestone: 'Proposal',
  },
  {
    id: 'thesis-005',
    title: 'Renewable Energy Integration in Smart Grids',
    scholar: { name: 'Eshan Jain', avatarUrl: 'https://picsum.photos/seed/scholar5/40/40' },
    department: 'Electrical Engineering',
    status: 'With VC',
    submissionDate: '2023-10-20',
    plagiarismScore: 10,
    guide: users[1],
    abstract: 'This research focuses on the challenges and solutions for integrating large-scale renewable energy sources into existing smart grid infrastructures.',
    milestone: 'Final',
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
  { name: 'Comp Sci', total: 45, color: 'hsl(var(--chart-1))' },
  { name: 'Biotech', total: 32, color: 'hsl(var(--chart-2))' },
  { name: 'English', total: 28, color: 'hsl(var(--chart-3))' },
  { name: 'Economics', total: 38, color: 'hsl(var(--chart-4))' },
  { name: 'Elec Eng', total: 41, color: 'hsl(var(--chart-5))' },
  { name: 'Mech Eng', total: 55, color: 'hsl(var(--chart-1))' },
  { name: 'Chemistry', total: 25, color: 'hsl(var(--chart-2))' },
];
