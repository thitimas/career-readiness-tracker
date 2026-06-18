import type {
  User,
  Student,
  StudentReadiness,
  Project,
  Experience,
  Certification,
  CareerMilestone,
  AdvisorNote,
  AISummary,
} from '@prisma/client'

export type {
  User,
  Student,
  StudentReadiness,
  Project,
  Experience,
  Certification,
  CareerMilestone,
  AdvisorNote,
  AISummary,
}

// Re-export enums so the rest of the app imports from one place
export {
  Role,
  ProgramType,
  EnrollmentStatus,
  PriorityStatus,
  JobSearchStatus,
  ResumeStatus,
  LinkedinStatus,
  GithubStatus,
  ProjectStatus,
  ExperienceType,
  ExperienceStatus,
  CertificationStatus,
  MilestoneType,
  NoteType,
} from '@prisma/client'

// API response shape
export type ApiResponse<T> = { data: T; error?: never } | { data?: never; error: string }

// Student with commonly needed relations
export type StudentWithReadiness = Student & {
  readiness: StudentReadiness | null
  assignedAdvisor: Pick<User, 'id' | 'name' | 'email'> | null
}

export type StudentDetail = Student & {
  readiness: StudentReadiness | null
  assignedAdvisor: Pick<User, 'id' | 'name' | 'email'> | null
  projects: Project[]
  experiences: Experience[]
  certifications: Certification[]
  milestones: CareerMilestone[]
  notes: (AdvisorNote & { author: Pick<User, 'id' | 'name'> })[]
  aiSummaries: AISummary[]
  _count: {
    projects: number
    experiences: number
    certifications: number
    milestones: number
    notes: number
  }
}

// Milestone type display labels
export const MILESTONE_LABELS: Record<string, string> = {
  RESUME_COMPLETED: 'Resume Completed',
  LINKEDIN_COMPLETED: 'LinkedIn Profile Completed',
  GITHUB_PORTFOLIO: 'GitHub Portfolio',
  CAREER_FAIR_ATTENDED: 'Career Fair Attended',
  MOCK_INTERVIEW_COMPLETED: 'Mock Interview Completed',
  INTERNSHIP_APPLICATION_SUBMITTED: 'Internship Application Submitted',
  INTERNSHIP_SECURED: 'Internship Secured',
  RESEARCH_EXPERIENCE: 'Research Experience',
  CERTIFICATION_EARNED: 'Certification Earned',
}

export const ALL_MILESTONE_TYPES = [
  'RESUME_COMPLETED',
  'LINKEDIN_COMPLETED',
  'GITHUB_PORTFOLIO',
  'CAREER_FAIR_ATTENDED',
  'MOCK_INTERVIEW_COMPLETED',
  'INTERNSHIP_APPLICATION_SUBMITTED',
  'INTERNSHIP_SECURED',
  'RESEARCH_EXPERIENCE',
  'CERTIFICATION_EARNED',
] as const

export const PROGRAM_TYPE_LABELS: Record<string, string> = {
  CS_MAJOR: 'CS Major',
  AI_CERTIFICATE: 'AI Certificate',
  BOTH: 'CS Major + AI Certificate',
}

export const ENROLLMENT_STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  GRADUATED: 'Graduated',
}

export const PRIORITY_STATUS_LABELS: Record<string, string> = {
  ON_TRACK: 'On Track',
  NEEDS_ATTENTION: 'Needs Attention',
  HIGH_PRIORITY: 'High Priority',
}

export const PRIORITY_STATUS_COLORS: Record<string, string> = {
  ON_TRACK: 'bg-green-100 text-green-700',
  NEEDS_ATTENTION: 'bg-yellow-100 text-yellow-700',
  HIGH_PRIORITY: 'bg-red-100 text-red-700',
}

export const JOB_SEARCH_STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: 'Not Started',
  EXPLORING: 'Exploring',
  ACTIVELY_SEARCHING: 'Actively Searching',
  OFFER_RECEIVED: 'Offer Received',
  PLACED: 'Placed',
}

export const EXPERIENCE_TYPE_LABELS: Record<string, string> = {
  INTERNSHIP: 'Internship',
  RESEARCH: 'Research',
  PEER_MENTOR: 'Peer Mentor',
  TEACHING_ASSISTANT: 'Teaching Assistant',
  CLUB_LEADERSHIP: 'Club Leadership',
  HACKATHON: 'Hackathon',
  OTHER: 'Other',
}
