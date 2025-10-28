

export type ThesisStatus =
  | 'Submitted'
  | 'With Guide'
  | 'With Registrar'
  | 'Approved'
  | 'Rejected'
  | 'Examiners Assigned'
  | 'Evaluation Pending'
  | 'With Evaluator'
  | 'Evaluation Completed'
  | 'With VC'
  | 'Awarded'
  ;

export type ThesisMilestone = 'Proposal' | 'Synopsis' | 'Final' | 'Viva';

export type ExaminerType = 'Internal' | 'External';

export type Examiner = {
  id: string;
  name: string;
  role: 'Internal Examiner' | 'External Examiner' | 'Examiner';
  examinerType?: ExaminerType;
  department: string;
  avatarUrl: string;
  institute?: string;
  specialization?: string;
  assignedTheses?: string[];
  active?: boolean;
  verified?: boolean;
};

export type Thesis = {
  id: string;
  title: string;
  scholar: {
    name: string;
    avatarUrl: string;
    id: string;
  };
  department: string;
  status: ThesisStatus;
  submissionDate: string;
  submissionMonth: string; // e.g., "Jan", "Feb"
  plagiarismScore: number;
  guide: User;
  abstract: string;
  milestone: ThesisMilestone;
  internalExaminer?: Examiner;
  externalExaminer?: Examiner;
  thesisURL?: string;
  plagiarismReportURL?: string;
  yearOfAward?: number;
};

export type User = {
  id: string;
  name: string;
  role: 'Scholar' | 'Guide' | 'Registrar' | 'VC' | 'Examiner';
  avatarUrl: string;
  email?: string;
  department?: string;
  prn?: string;
  trn?: string;
  guideId?: string;
  joinedYear?: number;
  contact?: string;
  status?: 'Active' | 'Under Review' | 'Awarded' | 'Dropped';
  isVerified?: boolean;
  thesisId?: string;
};

export type Activity = {
  id: string;
  user: User;
  action: string;
  timestamp: string;
  details?: string;
};

export type Notification = {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
};

export type Evaluation = {
  id: string;
  thesisId: string;
  examinerId: string;
  reportType: 'Initial' | 'Final' | 'Re-evaluation';
  submittedOn: string;
  score: number;
  fileUrl: string;
  remarks: string;
  status: 'Pending' | 'Submitted' | 'Reviewed';
};
