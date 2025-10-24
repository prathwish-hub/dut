export type ThesisStatus =
  | 'Submitted'
  | 'With Guide'
  | 'With Registrar'
  | 'With VC'
  | 'Approved'
  | 'Rejected';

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
  milestone: 'Proposal' | 'Synopsis' | 'Final' | 'Viva';
};

export type User = {
  id: string;
  name: string;
  role: 'Scholar' | 'Guide' | 'Registrar' | 'VC';
  avatarUrl: string;
};

export type Activity = {
  id: string;
  user: User;
  action: string;
  timestamp: string;
  details?: string;
};
