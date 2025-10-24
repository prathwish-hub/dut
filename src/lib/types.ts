export type ThesisStatus =
  | 'Submitted'
  | 'With Guide'
  | 'With Registrar'
  | 'With VC'
  | 'Approved'
  | 'Rejected'
  | 'Examiners Assigned'
  | 'Evaluation Pending';

export type ThesisMilestone = 'Proposal' | 'Synopsis' | 'Final' | 'Viva';

export type Examiner = {
  id: string;
  name: string;
  role: 'Internal Examiner' | 'External Examiner';
  department: string;
  avatarUrl: string;
};

export type Thesis = {
  id: string;
  title: string;
  scholar: {
    name: string;
    avatarUrl: string;
  };
  department: string;
  status: ThesisStatus;
  submissionDate: string;
  plagiarismScore: number;
  guide: User;
  abstract: string;
  milestone: ThesisMilestone;
  internalExaminer?: Examiner;
  externalExaminer?: Examiner;
};

export type User = {
  id: string;
  name: string;
  role: 'Scholar' | 'Guide' | 'Registrar' | 'VC';
  avatarUrl: string;
  email?: string;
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
