-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'ADVISOR');

-- CreateEnum
CREATE TYPE "ProgramType" AS ENUM ('CS_MAJOR', 'AI_CERTIFICATE', 'BOTH');

-- CreateEnum
CREATE TYPE "EnrollmentStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'GRADUATED');

-- CreateEnum
CREATE TYPE "JobSearchStatus" AS ENUM ('NOT_STARTED', 'EXPLORING', 'ACTIVELY_SEARCHING', 'OFFER_RECEIVED', 'PLACED');

-- CreateEnum
CREATE TYPE "ResumeStatus" AS ENUM ('NONE', 'DRAFT', 'REVIEWED', 'FINAL');

-- CreateEnum
CREATE TYPE "LinkedinStatus" AS ENUM ('NONE', 'CREATED', 'INCOMPLETE', 'COMPLETE');

-- CreateEnum
CREATE TYPE "GithubStatus" AS ENUM ('NONE', 'CREATED', 'ACTIVE');

-- CreateEnum
CREATE TYPE "ProjectStatus" AS ENUM ('IDEA', 'IN_PROGRESS', 'COMPLETED', 'DEPLOYED');

-- CreateEnum
CREATE TYPE "ExperienceType" AS ENUM ('INTERNSHIP', 'RESEARCH', 'PEER_MENTOR', 'TEACHING_ASSISTANT', 'CLUB_LEADERSHIP', 'HACKATHON', 'OTHER');

-- CreateEnum
CREATE TYPE "ExperienceStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'COMPLETED', 'WITHDREW');

-- CreateEnum
CREATE TYPE "CertificationStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "MilestoneType" AS ENUM ('RESUME_COMPLETED', 'LINKEDIN_COMPLETED', 'GITHUB_PORTFOLIO', 'CAREER_FAIR_ATTENDED', 'MOCK_INTERVIEW_COMPLETED', 'INTERNSHIP_APPLICATION_SUBMITTED', 'INTERNSHIP_SECURED', 'RESEARCH_EXPERIENCE', 'CERTIFICATION_EARNED');

-- CreateEnum
CREATE TYPE "NoteType" AS ENUM ('GENERAL', 'CAREER', 'RESUME', 'EXPERIENCE', 'FOLLOWUP');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'ADVISOR',
    "passwordHash" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Student" (
    "id" TEXT NOT NULL,
    "studentId" TEXT,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "programType" "ProgramType" NOT NULL,
    "enrollmentStatus" "EnrollmentStatus" NOT NULL DEFAULT 'ACTIVE',
    "graduationYear" INTEGER,
    "assignedAdvisorId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Student_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudentReadiness" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "jobSearchStatus" "JobSearchStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "careerInterests" TEXT,
    "resumeStatus" "ResumeStatus" NOT NULL DEFAULT 'NONE',
    "resumeUrl" TEXT,
    "resumeLastReviewedAt" TIMESTAMP(3),
    "resumeReviewedById" TEXT,
    "linkedinUrl" TEXT,
    "linkedinStatus" "LinkedinStatus" NOT NULL DEFAULT 'NONE',
    "githubUrl" TEXT,
    "githubUsername" TEXT,
    "githubStatus" "GithubStatus" NOT NULL DEFAULT 'NONE',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudentReadiness_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "projectUrl" TEXT,
    "repoUrl" TEXT,
    "techStack" TEXT[],
    "status" "ProjectStatus" NOT NULL DEFAULT 'IDEA',
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Experience" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "type" "ExperienceType" NOT NULL,
    "organization" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "isPaid" BOOLEAN,
    "isRemote" BOOLEAN,
    "status" "ExperienceStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Experience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Certification" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "issuer" TEXT,
    "issueDate" TIMESTAMP(3),
    "expiryDate" TIMESTAMP(3),
    "credentialUrl" TEXT,
    "status" "CertificationStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Certification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CareerMilestone" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "type" "MilestoneType" NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "recordedById" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CareerMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdvisorNote" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "noteType" "NoteType" NOT NULL DEFAULT 'GENERAL',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdvisorNote_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AISummary" (
    "id" TEXT NOT NULL,
    "studentId" TEXT NOT NULL,
    "generatedByAdvisorId" TEXT NOT NULL,
    "summaryContent" TEXT NOT NULL,
    "isLatest" BOOLEAN NOT NULL DEFAULT true,
    "generatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AISummary_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Student_studentId_key" ON "Student"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Student_email_key" ON "Student"("email");

-- CreateIndex
CREATE INDEX "Student_email_idx" ON "Student"("email");

-- CreateIndex
CREATE INDEX "Student_studentId_idx" ON "Student"("studentId");

-- CreateIndex
CREATE INDEX "Student_programType_idx" ON "Student"("programType");

-- CreateIndex
CREATE INDEX "Student_enrollmentStatus_idx" ON "Student"("enrollmentStatus");

-- CreateIndex
CREATE INDEX "Student_assignedAdvisorId_idx" ON "Student"("assignedAdvisorId");

-- CreateIndex
CREATE UNIQUE INDEX "StudentReadiness_studentId_key" ON "StudentReadiness"("studentId");

-- CreateIndex
CREATE INDEX "Project_studentId_idx" ON "Project"("studentId");

-- CreateIndex
CREATE INDEX "Experience_studentId_idx" ON "Experience"("studentId");

-- CreateIndex
CREATE INDEX "Experience_studentId_type_idx" ON "Experience"("studentId", "type");

-- CreateIndex
CREATE INDEX "Certification_studentId_idx" ON "Certification"("studentId");

-- CreateIndex
CREATE INDEX "CareerMilestone_studentId_idx" ON "CareerMilestone"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "CareerMilestone_studentId_type_key" ON "CareerMilestone"("studentId", "type");

-- CreateIndex
CREATE INDEX "AdvisorNote_studentId_idx" ON "AdvisorNote"("studentId");

-- CreateIndex
CREATE INDEX "AdvisorNote_studentId_createdAt_idx" ON "AdvisorNote"("studentId", "createdAt");

-- CreateIndex
CREATE INDEX "AISummary_studentId_idx" ON "AISummary"("studentId");

-- CreateIndex
CREATE INDEX "AISummary_studentId_isLatest_idx" ON "AISummary"("studentId", "isLatest");

-- AddForeignKey
ALTER TABLE "Student" ADD CONSTRAINT "Student_assignedAdvisorId_fkey" FOREIGN KEY ("assignedAdvisorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentReadiness" ADD CONSTRAINT "StudentReadiness_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudentReadiness" ADD CONSTRAINT "StudentReadiness_resumeReviewedById_fkey" FOREIGN KEY ("resumeReviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Project" ADD CONSTRAINT "Project_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Experience" ADD CONSTRAINT "Experience_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Certification" ADD CONSTRAINT "Certification_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerMilestone" ADD CONSTRAINT "CareerMilestone_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareerMilestone" ADD CONSTRAINT "CareerMilestone_recordedById_fkey" FOREIGN KEY ("recordedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvisorNote" ADD CONSTRAINT "AdvisorNote_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AdvisorNote" ADD CONSTRAINT "AdvisorNote_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AISummary" ADD CONSTRAINT "AISummary_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "Student"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AISummary" ADD CONSTRAINT "AISummary_generatedByAdvisorId_fkey" FOREIGN KEY ("generatedByAdvisorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
