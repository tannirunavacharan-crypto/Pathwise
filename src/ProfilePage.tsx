import { useEffect, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import type { LocalUser } from './lib/localStore'
import {
  ArrowDownToLine, ArrowLeft, FileText, LogOut, ShieldCheck, Trash2, Upload, UserRound,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import {
  getLocalProfile, getLocalProfileDocumentFile, getLocalResumeFile, logoutLocalAccount,
  removeLocalProfileDocument, saveLocalPersonalDetails, saveLocalProfileDocument,
} from './lib/localStore'
import type { ProfileRecord } from './types/profile'
import { emptyPersonalDetails } from './types/profile'
import type { PersonalDetails, ProfileDocumentCategory, StoredProfileDocument } from './types/profile'

function ProfileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="profile-detail">
      <span>{label}</span>
      <strong>{value || 'Not added yet'}</strong>
    </div>
  )
}

export default function ProfilePage({ user }: { user: LocalUser }) {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<ProfileRecord | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [resumeUrl, setResumeUrl] = useState('')
  const [resumeError, setResumeError] = useState('')
  const [personalDetails, setPersonalDetails] = useState<PersonalDetails>(emptyPersonalDetails)
  const [isSavingDetails, setIsSavingDetails] = useState(false)
  const [isUploadingDocument, setIsUploadingDocument] = useState(false)
  const [profileStatus, setProfileStatus] = useState('')

  useEffect(() => {
    let cancelled = false
    let objectUrl = ''

    const loadProfile = async () => {
      try {
        const savedProfile = await Promise.resolve().then(() => getLocalProfile(user.id))
        if (cancelled) return
        setProfile(savedProfile)
        setPersonalDetails(savedProfile?.personal_details ?? { ...emptyPersonalDetails })

        if (savedProfile?.resume_id) {
          const resume = await getLocalResumeFile(savedProfile.resume_id)
          if (cancelled) return
          if (resume) {
            objectUrl = URL.createObjectURL(resume)
            setResumeUrl(objectUrl)
          } else {
            setResumeError('The saved resume file is missing from this browser.')
          }
        }
      } catch (error) {
        if (!cancelled) setErrorMessage(error instanceof Error ? error.message : 'Could not load your profile.')
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void loadProfile()

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [user.id])

  const handleSignOut = () => {
    try {
      logoutLocalAccount()
      navigate('/auth', { replace: true })
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not log out from this browser.')
    }
  }

  const updatePersonalDetails = (field: keyof PersonalDetails, value: string) => {
    setPersonalDetails((current) => ({ ...current, [field]: value }))
    setProfileStatus('')
    setErrorMessage('')
  }

  const handlePersonalDetailsSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setErrorMessage('')
    setProfileStatus('')
    setIsSavingDetails(true)
    try {
      const savedProfile = saveLocalPersonalDetails(user, personalDetails)
      setProfile(savedProfile)
      setProfileStatus('Your personal details were saved in this browser.')
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save your personal details.')
    } finally {
      setIsSavingDetails(false)
    }
  }

  const handleDocumentUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    setErrorMessage('')
    setProfileStatus('')
    setIsUploadingDocument(true)
    try {
      const result = await saveLocalProfileDocument(user, 'educational', file)
      setProfile(result.profile)
      setProfileStatus(`${file.name} was saved in this browser.`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not save this document.')
    } finally {
      setIsUploadingDocument(false)
      input.value = ''
    }
  }

  const handleDocumentDownload = async (document: StoredProfileDocument) => {
    setErrorMessage('')
    try {
      const file = await getLocalProfileDocumentFile(document.id)
      if (!file) throw new Error(`The saved file “${document.file_name}” is missing from this browser.`)
      const objectUrl = URL.createObjectURL(file)
      const link = window.document.createElement('a')
      link.href = objectUrl
      link.download = document.file_name
      window.document.body.append(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30000)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not download this document.')
    }
  }

  const handleDocumentRemove = async (document: StoredProfileDocument) => {
    if (!window.confirm(`Remove “${document.file_name}” from this browser?`)) return
    setErrorMessage('')
    setProfileStatus('')
    try {
      const result = await removeLocalProfileDocument(user.id, document.id)
      setProfile(result.profile)
      setProfileStatus(`“${document.file_name}” was removed.${result.cleanupWarning}`)
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Could not remove this document.')
    }
  }

  const metadataName = user.user_metadata.full_name
  const displayName = profile?.full_name || metadataName || 'Your Pathwise profile'
  const profileDocuments = profile?.documents ?? []
  const educationalDocuments = profileDocuments.filter((document) => document.category === 'educational')

  const documentCategoryLabel = (category: ProfileDocumentCategory) => ({
    educational: 'Educational',
    identity: 'Identity',
    personal: 'Personal',
  })[category]

  return (
    <main className="profile-page">
      <header className="profile-page-header">
        <Link className="auth-brand" to="/"><span><UserRound size={21} /></span> Pathwise</Link>
        <Link className="profile-back-link" to="/"><ArrowLeft size={16} /> Back to career guidance</Link>
      </header>

      <div className="profile-page-container">
        <section className="profile-page-hero">
          <div className="profile-page-identity">
            <span className="profile-avatar"><UserRound size={28} /></span>
            <div>
              <span className="section-kicker">Your account</span>
              <h1>{displayName}</h1>
              <p>{user.email}</p>
            </div>
          </div>
          <button className="logout-button" type="button" onClick={handleSignOut}>
            <LogOut size={17} /> Log out
          </button>
        </section>

        {errorMessage && <p className="profile-page-error" role="alert">{errorMessage}</p>}
        {profileStatus && <p className="profile-save-status" role="status"><ShieldCheck size={16} /> {profileStatus}</p>}

        {isLoading ? (
          <p className="profile-page-status" role="status">Loading your saved details...</p>
        ) : (
          <>
            <section className="saved-profile-card">
              <div className="saved-profile-heading">
                <div>
                  <span className="section-kicker">Saved education</span>
                  <h2>Your education profile</h2>
                </div>
                <ShieldCheck size={22} />
              </div>
              {profile ? (
                <>
                  <div className="profile-details-grid">
                    <ProfileDetail label="Class 10 board" value={profile.class10_board} />
                    <ProfileDetail label="Class 10 passing year" value={profile.class10_year} />
                    <ProfileDetail label="Class 10 result" value={profile.class10_result ? `${profile.class10_result}%` : ''} />
                    <ProfileDetail label="Intermediate status" value={profile.inter_status} />
                    <ProfileDetail label="Intermediate stream" value={profile.inter_stream} />
                    <ProfileDetail label="Intermediate result" value={profile.inter_result ? `${profile.inter_result}%` : ''} />
                    <ProfileDetail label="Higher-study status" value={profile.higher_study_status} />
                    <ProfileDetail label="Course or degree" value={profile.higher_course} />
                    <ProfileDetail label="Major / specialization" value={profile.higher_field} />
                  </div>
                  <div className="saved-resume-card">
                    <div>
                      <strong>Resume</strong>
                      <p>{profile.resume_file_name || 'No resume saved'}</p>
                    </div>
                    {profile.resume_id && resumeUrl && (
                      <a className="resume-download-link" href={resumeUrl} download={profile.resume_file_name || undefined}>
                        <ArrowDownToLine size={16} /> Download saved resume
                      </a>
                    )}
                    {resumeError && <p className="profile-page-error" role="alert">{resumeError}</p>}
                  </div>
                  {profile.resume_text && (
                    <details className="saved-resume-text">
                      <summary>Resume text used for career suggestions</summary>
                      <p>{profile.resume_text}</p>
                    </details>
                  )}
                  <p className="profile-updated">Last saved {new Date(profile.updated_at).toLocaleString()}</p>
                </>
              ) : (
                <div className="empty-profile-state">
                  <p>You haven’t saved education details yet. Add them to your career profile to get personalized suggestions.</p>
                  <Link className="primary-button" to="/#profile-builder">Add education details <ArrowDownToLine size={16} /></Link>
                </div>
              )}
              <div className="education-documents">
                <div className="education-documents-heading">
                  <div>
                    <h3>Educational documents</h3>
                    <p>Certificates, marksheets, or other education records · PDF, JPG, or PNG · up to 10 MB each</p>
                  </div>
                  <label className="profile-document-picker">
                    <Upload size={16} /> {isUploadingDocument ? 'Saving...' : 'Add document'}
                    <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={handleDocumentUpload} disabled={isUploadingDocument} />
                  </label>
                </div>
                {educationalDocuments.length > 0 && (
                  <ul className="profile-document-list">
                    {educationalDocuments.map((document) => (
                      <li key={document.id}>
                        <div className="profile-document-info">
                          <FileText size={18} />
                          <div>
                            <strong>{document.file_name}</strong>
                            <span>{documentCategoryLabel(document.category)} · {(document.size / (1024 * 1024)).toFixed(2)} MB</span>
                          </div>
                        </div>
                        <div className="profile-document-actions">
                          <button type="button" onClick={() => void handleDocumentDownload(document)}><ArrowDownToLine size={15} /> Download</button>
                          <button type="button" onClick={() => void handleDocumentRemove(document)}><Trash2 size={15} /> Remove</button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>

            <section className="saved-profile-card profile-edit-card">
              <div className="saved-profile-heading">
                <div>
                  <span className="section-kicker">Contact and personal information</span>
                  <h2>Personal details</h2>
                </div>
                <UserRound size={22} />
              </div>
              <form className="profile-contact-form" onSubmit={handlePersonalDetailsSubmit}>
                <div className="profile-contact-grid">
                  <label>
                    Mobile number
                    <input type="tel" autoComplete="tel" maxLength={25} value={personalDetails.mobile_number} onChange={(event) => updatePersonalDetails('mobile_number', event.target.value)} />
                  </label>
                  <label>
                    Personal email
                    <input type="email" autoComplete="email" value={personalDetails.personal_email} onChange={(event) => updatePersonalDetails('personal_email', event.target.value)} />
                  </label>
                  <label>
                    Recovery email
                    <input type="email" autoComplete="email" value={personalDetails.recovery_email} onChange={(event) => updatePersonalDetails('recovery_email', event.target.value)} />
                  </label>
                  <label>
                    Date of birth
                    <input type="date" autoComplete="bday" value={personalDetails.date_of_birth} onChange={(event) => updatePersonalDetails('date_of_birth', event.target.value)} />
                  </label>
                  <label>
                    Emergency contact name
                    <input type="text" autoComplete="name" value={personalDetails.emergency_contact_name} onChange={(event) => updatePersonalDetails('emergency_contact_name', event.target.value)} />
                  </label>
                  <label>
                    Emergency contact mobile
                    <input type="tel" autoComplete="tel" maxLength={25} value={personalDetails.emergency_contact_mobile} onChange={(event) => updatePersonalDetails('emergency_contact_mobile', event.target.value)} />
                  </label>
                  <label className="profile-address-field">
                    Address
                    <textarea autoComplete="street-address" rows={3} value={personalDetails.address} onChange={(event) => updatePersonalDetails('address', event.target.value)} />
                  </label>
                </div>
                <button className="primary-button profile-save-button" type="submit" disabled={isSavingDetails}>
                  {isSavingDetails ? 'Saving details...' : 'Save personal details'}
                </button>
              </form>
            </section>

            <div className="profile-storage-note">
              <ShieldCheck size={17} />
              <p>Contact details, resumes, and educational documents are stored in this browser and are not encrypted or synced. Anyone with access to this browser profile may be able to access them.</p>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
