import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import bcrypt from 'bcryptjs'
import 'dotenv/config'

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! })
const db = new PrismaClient({ adapter })

async function main() {
  console.log('Seeding database...')

  // ── Users ──────────────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('Admin1234!', 12)
  const advisorHash = await bcrypt.hash('Advisor1234!', 12)

  await db.user.upsert({
    where: { email: 'admin@example.edu' },
    update: {},
    create: {
      email: 'admin@example.edu',
      name: 'System Administrator',
      role: 'ADMIN',
      passwordHash: adminHash,
    },
  })

  const advisor1 = await db.user.upsert({
    where: { email: 'j.smith@example.edu' },
    update: {},
    create: {
      email: 'j.smith@example.edu',
      name: 'Dr. Janet Smith',
      role: 'ADVISOR',
      passwordHash: advisorHash,
    },
  })

  const advisor2 = await db.user.upsert({
    where: { email: 'm.chen@example.edu' },
    update: {},
    create: {
      email: 'm.chen@example.edu',
      name: 'Prof. Michael Chen',
      role: 'ADVISOR',
      passwordHash: advisorHash,
    },
  })

  console.log(`Created users: admin, advisor1, advisor2`)

  // ── Students ───────────────────────────────────────────────────────────────
  const students = [
    {
      studentId: 'CS20210001',
      firstName: 'Aisha',
      lastName: 'Johnson',
      email: 'ajohnson@student.example.edu',
      phone: '917-555-0101',
      programType: 'CS_MAJOR' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'ON_TRACK' as const,
      graduationYear: 2025,
      assignedAdvisorId: advisor1.id,
      currentGoal: 'Secure a full-time software engineering offer before graduation',
      advisorAction: 'Introduce Aisha to fintech alumni network and review negotiation strategy',
      studentAction: 'Apply to 5 full-time roles per week and complete two mock interviews',
    },
    {
      studentId: 'CS20210002',
      firstName: 'Marcus',
      lastName: 'Rivera',
      email: 'mrivera@student.example.edu',
      phone: '718-555-0102',
      programType: 'AI_CERTIFICATE' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'NEEDS_ATTENTION' as const,
      graduationYear: 2025,
      assignedAdvisorId: advisor1.id,
      currentGoal: 'Build a polished resume and complete first technical application',
      advisorAction: 'Run a resume workshop and review draft within one week',
      studentAction: 'Revise resume using workshop feedback and submit to career services for review',
    },
    {
      studentId: 'CS20220003',
      firstName: 'Priya',
      lastName: 'Patel',
      email: 'ppatel@student.example.edu',
      programType: 'BOTH' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'NEEDS_ATTENTION' as const,
      graduationYear: 2026,
      assignedAdvisorId: advisor2.id,
      currentGoal: 'Gain research experience to strengthen PhD applications',
      advisorAction: 'Connect Priya with Prof. Rodriguez to discuss open research positions',
      studentAction: 'Email Prof. Rodriguez and attend the research lab info session this semester',
    },
    {
      studentId: 'CS20220004',
      firstName: 'David',
      lastName: 'Kim',
      email: 'dkim@student.example.edu',
      phone: '347-555-0104',
      programType: 'CS_MAJOR' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'ON_TRACK' as const,
      graduationYear: 2026,
      assignedAdvisorId: advisor2.id,
    },
    {
      studentId: 'CS20230005',
      firstName: 'Sofia',
      lastName: 'Martinez',
      email: 'smartinez@student.example.edu',
      programType: 'AI_CERTIFICATE' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'ON_TRACK' as const,
      graduationYear: 2027,
      assignedAdvisorId: advisor1.id,
    },
    {
      studentId: 'CS20230006',
      firstName: 'James',
      lastName: 'Wilson',
      email: 'jwilson@student.example.edu',
      phone: '646-555-0106',
      programType: 'CS_MAJOR' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'ON_TRACK' as const,
      graduationYear: 2027,
      assignedAdvisorId: advisor2.id,
    },
    {
      studentId: 'CS20200007',
      firstName: 'Nadia',
      lastName: 'Osei',
      email: 'nosei@student.example.edu',
      programType: 'CS_MAJOR' as const,
      enrollmentStatus: 'GRADUATED' as const,
      priorityStatus: 'ON_TRACK' as const,
      graduationYear: 2024,
      assignedAdvisorId: advisor1.id,
    },
    {
      studentId: 'CS20230008',
      firstName: 'Tyler',
      lastName: 'Brown',
      email: 'tbrown@student.example.edu',
      phone: '212-555-0108',
      programType: 'BOTH' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'HIGH_PRIORITY' as const,
      graduationYear: 2027,
      assignedAdvisorId: advisor2.id,
      currentGoal: 'Re-engage with career planning after missed advising meetings',
      advisorAction: 'Reach out directly to schedule a one-on-one check-in this week',
      studentAction: 'Attend the rescheduled advising meeting and create a resume draft',
    },
    {
      studentId: 'CS20220009',
      firstName: 'Fatima',
      lastName: 'Hassan',
      email: 'fhassan@student.example.edu',
      programType: 'CS_MAJOR' as const,
      enrollmentStatus: 'INACTIVE' as const,
      priorityStatus: 'HIGH_PRIORITY' as const,
      graduationYear: 2026,
    },
    {
      studentId: 'CS20230010',
      firstName: 'Kevin',
      lastName: 'Nguyen',
      email: 'knguyen@student.example.edu',
      phone: '516-555-0110',
      programType: 'AI_CERTIFICATE' as const,
      enrollmentStatus: 'ACTIVE' as const,
      priorityStatus: 'ON_TRACK' as const,
      graduationYear: 2027,
      assignedAdvisorId: advisor1.id,
    },
  ]

  for (const studentData of students) {
    const student = await db.student.upsert({
      where: { email: studentData.email },
      update: {},
      create: studentData,
    })

    // Create readiness record for each student
    await db.studentReadiness.upsert({
      where: { studentId: student.id },
      update: {},
      create: { studentId: student.id },
    })
  }

  console.log(`Created ${students.length} students`)

  // ── Enrich first few students with sample data ────────────────────────────
  const aisha = await db.student.findUnique({ where: { email: 'ajohnson@student.example.edu' } })
  const marcus = await db.student.findUnique({ where: { email: 'mrivera@student.example.edu' } })
  const priya = await db.student.findUnique({ where: { email: 'ppatel@student.example.edu' } })
  const tyler = await db.student.findUnique({ where: { email: 'tbrown@student.example.edu' } })
  const fatima = await db.student.findUnique({ where: { email: 'fhassan@student.example.edu' } })

  if (aisha) {
    await db.studentReadiness.update({
      where: { studentId: aisha.id },
      data: {
        jobSearchStatus: 'ACTIVELY_SEARCHING',
        careerInterests: 'Software engineering, machine learning, fintech startups',
        resumeStatus: 'REVIEWED',
        resumeUrl: 'https://drive.google.com/file/sample-resume',
        linkedinStatus: 'COMPLETE',
        linkedinUrl: 'https://linkedin.com/in/aisha-johnson',
        githubStatus: 'ACTIVE',
        githubUrl: 'https://github.com/ajohnson',
        githubUsername: 'ajohnson',
      },
    })

    await db.experience.createMany({
      data: [
        {
          studentId: aisha.id,
          type: 'INTERNSHIP',
          organization: 'JPMorgan Chase',
          role: 'Software Engineering Intern',
          startDate: new Date('2024-06-01'),
          endDate: new Date('2024-08-15'),
          isPaid: true,
          isRemote: false,
          status: 'COMPLETED',
          notes: 'Built internal dashboard using React and Python',
        },
        {
          studentId: aisha.id,
          type: 'RESEARCH',
          organization: 'CUNY Computer Science Dept',
          role: 'Undergraduate Research Assistant',
          startDate: new Date('2024-01-15'),
          status: 'IN_PROGRESS',
          notes: 'Working on NLP project with Prof. Chen',
        },
      ],
    })

    await db.project.createMany({
      data: [
        {
          studentId: aisha.id,
          title: 'StudyBuddy AI',
          description: 'Peer study matching app using ML for CUNY students',
          repoUrl: 'https://github.com/ajohnson/studybuddy',
          techStack: ['Python', 'Flask', 'React', 'PostgreSQL'],
          status: 'DEPLOYED',
        },
      ],
    })

    await db.careerMilestone.createMany({
      data: [
        {
          studentId: aisha.id,
          type: 'RESUME_COMPLETED',
          completedAt: new Date('2024-03-01'),
          recordedById: advisor1.id,
        },
        {
          studentId: aisha.id,
          type: 'LINKEDIN_COMPLETED',
          completedAt: new Date('2024-03-15'),
          recordedById: advisor1.id,
        },
        {
          studentId: aisha.id,
          type: 'INTERNSHIP_SECURED',
          completedAt: new Date('2024-04-10'),
          notes: 'JPMorgan Chase summer internship',
          recordedById: advisor1.id,
        },
        {
          studentId: aisha.id,
          type: 'GITHUB_PORTFOLIO',
          completedAt: new Date('2024-02-20'),
          recordedById: advisor1.id,
        },
      ],
    })

    await db.advisorNote.create({
      data: {
        studentId: aisha.id,
        authorId: advisor1.id,
        content:
          'Aisha is a strong candidate — completed JPMorgan internship with excellent feedback. Currently applying to full-time roles at fintech companies. Should focus on negotiation prep for upcoming offers.',
        noteType: 'CAREER',
      },
    })
  }

  if (marcus) {
    await db.studentReadiness.update({
      where: { studentId: marcus.id },
      data: {
        jobSearchStatus: 'EXPLORING',
        careerInterests: 'AI/ML engineering, data science, healthcare tech',
        resumeStatus: 'DRAFT',
        linkedinStatus: 'INCOMPLETE',
        linkedinUrl: 'https://linkedin.com/in/m-rivera',
        githubStatus: 'CREATED',
        githubUrl: 'https://github.com/mrivera',
        githubUsername: 'mrivera',
      },
    })

    await db.careerMilestone.createMany({
      data: [
        {
          studentId: marcus.id,
          type: 'GITHUB_PORTFOLIO',
          completedAt: new Date('2024-09-01'),
          recordedById: advisor1.id,
        },
        {
          studentId: marcus.id,
          type: 'MOCK_INTERVIEW_COMPLETED',
          completedAt: new Date('2024-10-15'),
          notes: 'CS Career Fair mock interview session',
          recordedById: advisor1.id,
        },
      ],
    })

    await db.advisorNote.create({
      data: {
        studentId: marcus.id,
        authorId: advisor1.id,
        content:
          'Resume needs significant improvement before applying. Scheduled resume workshop for next week. Strong technical skills but needs to practice communicating them in writing.',
        noteType: 'RESUME',
      },
    })
  }

  if (priya) {
    await db.studentReadiness.update({
      where: { studentId: priya.id },
      data: {
        jobSearchStatus: 'NOT_STARTED',
        careerInterests: 'Machine learning research, PhD programs',
        resumeStatus: 'NONE',
        linkedinStatus: 'NONE',
        githubStatus: 'NONE',
      },
    })

    await db.advisorNote.create({
      data: {
        studentId: priya.id,
        authorId: advisor2.id,
        content:
          'Junior year student. Interested in pursuing PhD after graduation. Recommended she start building research experience this semester. Will connect her with Prof. Rodriguez.',
        noteType: 'CAREER',
      },
    })
  }

  if (tyler) {
    await db.studentReadiness.update({
      where: { studentId: tyler.id },
      data: {
        jobSearchStatus: 'NOT_STARTED',
        careerInterests: 'Undecided — exploring software engineering and AI roles',
        resumeStatus: 'NONE',
        linkedinStatus: 'NONE',
        githubStatus: 'NONE',
      },
    })

    await db.advisorNote.create({
      data: {
        studentId: tyler.id,
        authorId: advisor2.id,
        content:
          'Missed last two scheduled advising meetings. No resume, LinkedIn, or GitHub progress despite being a senior graduating this year. Flagged as high priority — needs immediate outreach.',
        noteType: 'FOLLOWUP',
      },
    })
  }

  if (fatima) {
    await db.advisorNote.create({
      data: {
        studentId: fatima.id,
        authorId: advisor1.id,
        content:
          'Enrollment status changed to inactive this semester and student is currently unassigned to an advisor. Needs follow-up to confirm intentions before re-engaging on career readiness.',
        noteType: 'FOLLOWUP',
      },
    })
  }

  console.log('Seed data created successfully')
  console.log('')
  console.log('Login credentials:')
  console.log('  Admin:    admin@example.edu    / Admin1234!')
  console.log('  Advisor1: j.smith@example.edu  / Advisor1234!')
  console.log('  Advisor2: m.chen@example.edu   / Advisor1234!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => db.$disconnect())
