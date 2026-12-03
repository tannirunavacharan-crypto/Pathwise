export type StudentProfile = {
  class10Board: string
  class10Year: string
  class10Result: string
  interStatus: string
  interStream: string
  interResult: string
  higherStudyStatus: string
  higherCourse: string
  higherField: string
}

export type PersonalDetails = {
  mobile_number: string
  personal_email: string
  recovery_email: string
  date_of_birth: string
  address: string
  emergency_contact_name: string
  emergency_contact_mobile: string
}

export type ProfileDocumentCategory = 'educational' | 'identity' | 'personal'

export type PersonalDocumentCategory =
  | 'aadhaar'
  | 'passport'
  | 'ration_card'
  | 'parent_aadhaar'
  | 'parent_passport'
  | 'bank_passbook'
  | 'voter_id'

export type StoredProfileDocument = {
  id: string
  file_name: string
  category: ProfileDocumentCategory
  content_type: string
  size: number
  added_at: string
}

export type PersonalDocumentVaultConfig = {
  version: 1
  salt: string
  verification_iv: string
  verification_ciphertext: string
}

export type PersonalDocumentPointer = {
  id: string
  added_at: string
}

export type PersonalDocumentInfo = {
  id: string
  file_name: string
  category: PersonalDocumentCategory
  content_type: string
  size: number
  added_at: string
}

export type ProfileRecord = {
  id: string
  email: string | null
  full_name: string | null
  class10_board: string
  class10_year: string
  class10_result: string
  inter_status: string
  inter_stream: string
  inter_result: string
  higher_study_status: string
  higher_course: string
  higher_field: string
  resume_text: string
  resume_id: string | null
  resume_file_name: string | null
  personal_details?: PersonalDetails
  documents?: StoredProfileDocument[]
  personal_document_vault?: PersonalDocumentVaultConfig
  personal_documents?: PersonalDocumentPointer[]
  updated_at: string
}

export const emptyPersonalDetails: PersonalDetails = {
  mobile_number: '',
  personal_email: '',
  recovery_email: '',
  date_of_birth: '',
  address: '',
  emergency_contact_name: '',
  emergency_contact_mobile: '',
}

export const emptyStudentProfile: StudentProfile = {
  class10Board: '',
  class10Year: '',
  class10Result: '',
  interStatus: '',
  interStream: '',
  interResult: '',
  higherStudyStatus: '',
  higherCourse: '',
  higherField: '',
}

export function toStudentProfile(record: ProfileRecord): StudentProfile {
  return {
    class10Board: record.class10_board,
    class10Year: record.class10_year,
    class10Result: record.class10_result,
    interStatus: record.inter_status,
    interStream: record.inter_stream,
    interResult: record.inter_result,
    higherStudyStatus: record.higher_study_status,
    higherCourse: record.higher_course,
    higherField: record.higher_field,
  }
}

export function isProfileRecord(value: unknown): value is ProfileRecord {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const record = value as Record<string, unknown>
  const requiredStrings = [
    'id',
    'class10_board',
    'class10_year',
    'class10_result',
    'inter_status',
    'inter_stream',
    'inter_result',
    'higher_study_status',
    'higher_course',
    'higher_field',
    'resume_text',
    'updated_at',
  ]

  const personalDetails = record.personal_details
  const validPersonalDetails = personalDetails === undefined ||
    (typeof personalDetails === 'object' &&
      personalDetails !== null &&
      !Array.isArray(personalDetails) &&
      Object.keys(emptyPersonalDetails).every((key) => {
        return typeof (personalDetails as Record<string, unknown>)[key] === 'string'
      }))
  const documents = record.documents
  const validDocuments = documents === undefined ||
    (Array.isArray(documents) && documents.every((document) => {
      if (typeof document !== 'object' || document === null || Array.isArray(document)) return false
      const item = document as Record<string, unknown>
      return typeof item.id === 'string' &&
        typeof item.file_name === 'string' &&
        ['educational', 'identity', 'personal'].includes(String(item.category)) &&
        typeof item.content_type === 'string' &&
        typeof item.size === 'number' &&
        typeof item.added_at === 'string'
    }))
  const vault = record.personal_document_vault
  const validVault = vault === undefined ||
    (typeof vault === 'object' &&
      vault !== null &&
      !Array.isArray(vault) &&
      (vault as Record<string, unknown>).version === 1 &&
      typeof (vault as Record<string, unknown>).salt === 'string' &&
      typeof (vault as Record<string, unknown>).verification_iv === 'string' &&
      typeof (vault as Record<string, unknown>).verification_ciphertext === 'string')
  const personalDocuments = record.personal_documents
  const validPersonalDocuments = personalDocuments === undefined ||
    (Array.isArray(personalDocuments) && personalDocuments.every((document) => {
      if (typeof document !== 'object' || document === null || Array.isArray(document)) return false
      const item = document as Record<string, unknown>
      return typeof item.id === 'string' && typeof item.added_at === 'string'
    }))

  return requiredStrings.every((key) => typeof record[key] === 'string') &&
    (record.email === null || typeof record.email === 'string') &&
    (record.full_name === null || typeof record.full_name === 'string') &&
    (record.resume_id === null || typeof record.resume_id === 'string') &&
    (record.resume_file_name === null || typeof record.resume_file_name === 'string') &&
    validPersonalDetails &&
    validDocuments &&
    validVault &&
    validPersonalDocuments
}
