import type { StudentDetail } from '@/types'
import { EXPERIENCE_TYPE_LABELS, PROGRAM_TYPE_LABELS } from '@/types'

export async function generateStudentSummary(student: StudentDetail): Promise<string> {
  const apiKey = process.env.LLM_API_KEY
  const apiUrl = process.env.LLM_API_URL

  if (!apiKey || !apiUrl) {
    throw new Error('LLM_API_KEY and LLM_API_URL must be configured to generate summaries')
  }

  const prompt = buildSummaryPrompt(student)

  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: process.env.LLM_MODEL ?? 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    }),
  })

  if (!response.ok) {
    throw new Error(`LLM API request failed: ${response.statusText}`)
  }

  const json = await response.json()

  // Handle both OpenAI-compatible and Anthropic response shapes
  const content =
    json?.choices?.[0]?.message?.content ?? // OpenAI format
    json?.content?.[0]?.text // Anthropic format

  if (!content) {
    throw new Error('No content in LLM response')
  }

  return content as string
}

function buildSummaryPrompt(student: StudentDetail): string {
  const name = `${student.firstName} ${student.lastName}`
  const program = PROGRAM_TYPE_LABELS[student.programType] ?? student.programType
  const readiness = student.readiness

  const experienceSummary = student.experiences
    .map(
      (e) =>
        `${EXPERIENCE_TYPE_LABELS[e.type] ?? e.type}: ${e.role} at ${e.organization} (${e.status})`
    )
    .join(', ')

  const projectSummary = student.projects
    .map((p) => `${p.title} [${p.status}]`)
    .join(', ')

  const certSummary = student.certifications
    .map((c) => `${c.name} from ${c.issuer ?? 'unknown'} [${c.status}]`)
    .join(', ')

  const milestoneCount = student.milestones.length

  return `You are an academic advisor assistant at a university. Write a 2-3 paragraph career readiness summary for an advisor preparing to meet with this student.

Student Profile:
- Name: ${name}
- Program: ${program}
- Enrollment Status: ${student.enrollmentStatus}
- Graduation Year: ${student.graduationYear ?? 'Not specified'}
- Job Search Status: ${readiness?.jobSearchStatus ?? 'Not tracked'}
- Career Interests: ${readiness?.careerInterests ?? 'Not specified'}

Career Readiness:
- Resume Status: ${readiness?.resumeStatus ?? 'NONE'}
- LinkedIn Status: ${readiness?.linkedinStatus ?? 'NONE'}
- GitHub Status: ${readiness?.githubStatus ?? 'NONE'}

Experience (${student.experiences.length} total): ${experienceSummary || 'None recorded'}

Projects (${student.projects.length} total): ${projectSummary || 'None recorded'}

Certifications (${student.certifications.length} total): ${certSummary || 'None recorded'}

Milestones Achieved: ${milestoneCount} of 9

The summary should:
1. Highlight strengths and notable achievements
2. Identify gaps or areas needing attention
3. Be concise and useful for a 30-minute advising session
Do not invent information not provided above.`
}
