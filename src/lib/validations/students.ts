import { z } from 'zod'

export const createStudentSchema = z.object({
  studentId: z.string().optional(),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  programType: z.enum(['CS_MAJOR', 'AI_CERTIFICATE', 'BOTH']),
  enrollmentStatus: z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED']).default('ACTIVE'),
  priorityStatus: z.enum(['ON_TRACK', 'NEEDS_ATTENTION', 'HIGH_PRIORITY']).default('ON_TRACK'),
  graduationYear: z.number().int().min(2000).max(2040).optional().nullable(),
  assignedAdvisorId: z.string().optional().nullable(),
  currentGoal: z.string().max(1000).optional().nullable(),
  advisorAction: z.string().max(1000).optional().nullable(),
  studentAction: z.string().max(1000).optional().nullable(),
})

export const updateStudentSchema = createStudentSchema.partial()

export const studentListQuerySchema = z.object({
  search: z.string().optional(),
  program: z.enum(['CS_MAJOR', 'AI_CERTIFICATE', 'BOTH']).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED']).optional(),
  jobSearchStatus: z
    .enum(['NOT_STARTED', 'EXPLORING', 'ACTIVELY_SEARCHING', 'OFFER_RECEIVED', 'PLACED'])
    .optional(),
  advisorId: z.string().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(25),
  sort: z.enum(['firstName', 'lastName', 'email', 'createdAt', 'updatedAt']).default('lastName'),
  order: z.enum(['asc', 'desc']).default('asc'),
})

export const updateReadinessSchema = z.object({
  jobSearchStatus: z
    .enum(['NOT_STARTED', 'EXPLORING', 'ACTIVELY_SEARCHING', 'OFFER_RECEIVED', 'PLACED'])
    .optional(),
  careerInterests: z.string().max(1000).optional().nullable(),
  resumeStatus: z.enum(['NONE', 'DRAFT', 'REVIEWED', 'FINAL']).optional(),
  resumeUrl: z.string().url('Invalid URL').optional().nullable(),
  resumeLastReviewedAt: z.string().datetime().optional().nullable(),
  resumeReviewedById: z.string().optional().nullable(),
  linkedinUrl: z.string().url('Invalid URL').optional().nullable(),
  linkedinStatus: z.enum(['NONE', 'CREATED', 'INCOMPLETE', 'COMPLETE']).optional(),
  githubUrl: z.string().url('Invalid URL').optional().nullable(),
  githubUsername: z.string().optional().nullable(),
  githubStatus: z.enum(['NONE', 'CREATED', 'ACTIVE']).optional(),
})

export const createProjectSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  projectUrl: z.string().url('Invalid URL').optional().nullable(),
  repoUrl: z.string().url('Invalid URL').optional().nullable(),
  techStack: z.array(z.string()).default([]),
  status: z.enum(['IDEA', 'IN_PROGRESS', 'COMPLETED', 'DEPLOYED']).default('IDEA'),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
})

export const updateProjectSchema = createProjectSchema.partial()

export const createExperienceSchema = z.object({
  type: z.enum([
    'INTERNSHIP',
    'RESEARCH',
    'PEER_MENTOR',
    'TEACHING_ASSISTANT',
    'CLUB_LEADERSHIP',
    'HACKATHON',
    'OTHER',
  ]),
  organization: z.string().min(1, 'Organization is required'),
  role: z.string().min(1, 'Role is required'),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  isPaid: z.boolean().optional().nullable(),
  isRemote: z.boolean().optional().nullable(),
  status: z.enum(['PLANNED', 'IN_PROGRESS', 'COMPLETED', 'WITHDREW']).default('IN_PROGRESS'),
  notes: z.string().optional().nullable(),
})

export const updateExperienceSchema = createExperienceSchema.partial()

export const createCertificationSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  issuer: z.string().optional().nullable(),
  issueDate: z.string().datetime().optional().nullable(),
  expiryDate: z.string().datetime().optional().nullable(),
  credentialUrl: z.string().url('Invalid URL').optional().nullable(),
  status: z.enum(['IN_PROGRESS', 'COMPLETED', 'EXPIRED']).default('IN_PROGRESS'),
})

export const updateCertificationSchema = createCertificationSchema.partial()

export const createMilestoneSchema = z.object({
  type: z.enum([
    'RESUME_COMPLETED',
    'LINKEDIN_COMPLETED',
    'GITHUB_PORTFOLIO',
    'CAREER_FAIR_ATTENDED',
    'MOCK_INTERVIEW_COMPLETED',
    'INTERNSHIP_APPLICATION_SUBMITTED',
    'INTERNSHIP_SECURED',
    'RESEARCH_EXPERIENCE',
    'CERTIFICATION_EARNED',
  ]),
  completedAt: z.string().datetime().default(() => new Date().toISOString()),
  notes: z.string().optional().nullable(),
})

export const createNoteSchema = z.object({
  content: z.string().min(1, 'Note content is required').max(5000),
  noteType: z.enum(['GENERAL', 'CAREER', 'RESUME', 'EXPERIENCE', 'FOLLOWUP']).default('GENERAL'),
})

export const updateNoteSchema = createNoteSchema.partial()

export const csvImportRowSchema = z.object({
  studentId: z.string().optional(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  programType: z.enum(['CS_MAJOR', 'AI_CERTIFICATE', 'BOTH']),
  enrollmentStatus: z.enum(['ACTIVE', 'INACTIVE', 'GRADUATED']).default('ACTIVE'),
  graduationYear: z.coerce.number().int().min(2000).max(2040).optional(),
})

export type CreateStudentInput = z.infer<typeof createStudentSchema>
export type UpdateStudentInput = z.infer<typeof updateStudentSchema>
export type StudentListQuery = z.infer<typeof studentListQuerySchema>
export type UpdateReadinessInput = z.infer<typeof updateReadinessSchema>
export type CreateProjectInput = z.infer<typeof createProjectSchema>
export type CreateExperienceInput = z.infer<typeof createExperienceSchema>
export type CreateCertificationInput = z.infer<typeof createCertificationSchema>
export type CreateMilestoneInput = z.infer<typeof createMilestoneSchema>
export type CreateNoteInput = z.infer<typeof createNoteSchema>
export type CsvImportRow = z.infer<typeof csvImportRowSchema>
