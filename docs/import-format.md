# CSV Import Format

Used for `/students/import` to bulk-create or update student records.

## Required columns

| Column | Type | Notes |
|---|---|---|
| `firstName` | string | Required |
| `lastName` | string | Required |
| `email` | string | Required. Used as the unique key for upsert. |

## Optional columns

| Column | Type | Notes |
|---|---|---|
| `studentId` | string | Institution student ID |
| `phone` | string | Any format |
| `programType` | enum | `CS_MAJOR`, `AI_CERTIFICATE`, or `BOTH`. Defaults to `CS_MAJOR`. |
| `enrollmentStatus` | enum | `ACTIVE`, `INACTIVE`, or `GRADUATED`. Defaults to `ACTIVE`. |
| `graduationYear` | integer | 4-digit year (e.g. `2026`) |
| `assignedAdvisorEmail` | string | Must match an existing advisor email |

## Example file

```csv
firstName,lastName,email,phone,studentId,programType,enrollmentStatus,graduationYear,assignedAdvisorEmail
Jane,Doe,jane.doe@college.edu,555-1234,S001,CS_MAJOR,ACTIVE,2026,j.smith@example.edu
John,Smith,john.smith@college.edu,,S002,AI_CERTIFICATE,ACTIVE,2025,m.chen@example.edu
Alice,Chen,alice.chen@college.edu,,,BOTH,ACTIVE,2027,
```

## Behavior

- **Match by email**: If a student with that email already exists, their record is updated. Otherwise, a new student is created.
- **Invalid rows**: Rows with validation errors are shown in a warning banner during preview and are skipped during import.
- **Preview step**: The UI shows a parsed preview before committing. No data is saved until you click "Confirm Import".
- **Advisor matching**: If `assignedAdvisorEmail` doesn't match an existing active advisor, the field is ignored (not an error).

## Export format

The CSV export at `/api/analytics/export` uses a superset of these columns and includes readiness data. It cannot be re-imported directly — strip to the columns above first.
