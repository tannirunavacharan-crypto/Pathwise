import { emptyPersonalDetails, isProfileRecord } from '../types/profile'
import type {
  PersonalDetails, PersonalDocumentCategory, PersonalDocumentInfo, PersonalDocumentPointer,
  PersonalDocumentVaultConfig, ProfileDocumentCategory, ProfileRecord, StoredProfileDocument,
  StudentProfile,
} from '../types/profile'

const ACCOUNT_KEY = 'pathwise.accounts.v1'
const SESSION_KEY = 'pathwise.session.v1'
const PROFILE_KEY = 'pathwise.profiles.v1'
const DATABASE_NAME = 'pathwise-local'
const RESUME_STORE = 'resumes'
const PROFILE_DOCUMENT_STORE = 'profile-documents'
const PERSONAL_VAULT_STORE = 'personal-document-vault'
const PROFILE_DOCUMENT_LIMIT = 10 * 1024 * 1024
const AUTH_EVENT = 'pathwise-local-auth-change'
const HASH_ITERATIONS = 210000
const VAULT_KDF_ITERATIONS = 600000
const VAULT_VERIFIER = 'pathwise-personal-document-vault-v1'

type LocalAccount = {
  id: string
  email: string
  full_name: string
  salt: string
  password_hash: string
  created_at: string
}

export type LocalUser = {
  id: string
  email: string
  user_metadata: { full_name: string }
}

type LocalProfileInput = StudentProfile & {
  resumeText: string
}

export function subscribeToLocalAuthChanges(listener: () => void) {
  window.addEventListener(AUTH_EVENT, listener)
  window.addEventListener('storage', listener)
  return () => {
    window.removeEventListener(AUTH_EVENT, listener)
    window.removeEventListener('storage', listener)
  }
}

function emitAuthChange() {
  window.dispatchEvent(new Event(AUTH_EVENT))
}

function readAccounts(): LocalAccount[] {
  const serialized = localStorage.getItem(ACCOUNT_KEY)
  if (!serialized) return []

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Saved local accounts could not be read. Browser storage may be damaged.')
  }

  if (!Array.isArray(value) || !value.every(isLocalAccount)) {
    throw new Error('Saved local accounts have an unexpected format.')
  }
  return value
}

function isLocalAccount(value: unknown): value is LocalAccount {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const account = value as Record<string, unknown>
  return typeof account.id === 'string' &&
    typeof account.email === 'string' &&
    typeof account.full_name === 'string' &&
    typeof account.salt === 'string' &&
    typeof account.password_hash === 'string' &&
    typeof account.created_at === 'string'
}

function readProfiles(): Record<string, ProfileRecord> {
  const serialized = localStorage.getItem(PROFILE_KEY)
  if (!serialized) return {}

  let value: unknown
  try {
    value = JSON.parse(serialized)
  } catch {
    throw new Error('Saved profiles could not be read. Browser storage may be damaged.')
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('Saved profiles have an unexpected format.')
  }

  const profiles: Record<string, ProfileRecord> = {}
  for (const [id, record] of Object.entries(value)) {
    if (!isProfileRecord(record) || record.id !== id) {
      throw new Error('A saved profile has an unexpected format.')
    }
    profiles[id] = record
  }
  return profiles
}

function toLocalUser(account: LocalAccount): LocalUser {
  return {
    id: account.id,
    email: account.email,
    user_metadata: { full_name: account.full_name },
  }
}

export function getCurrentLocalUser(): LocalUser | null {
  const id = localStorage.getItem(SESSION_KEY)
  if (!id) return null
  const account = readAccounts().find((savedAccount) => savedAccount.id === id)
  return account ? toLocalUser(account) : null
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex: string): Uint8Array {
  return Uint8Array.from(hex.match(/.{2}/g) ?? [], (byte) => Number.parseInt(byte, 16))
}

function bytesToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return Uint8Array.from(bytes).buffer
}

async function hashPassword(password: string, salt: Uint8Array): Promise<string> {
  if (!crypto.subtle) throw new Error('Secure browser cryptography is unavailable. Use localhost or HTTPS.')
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const saltBuffer = Uint8Array.from(salt).buffer
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBuffer, iterations: HASH_ITERATIONS, hash: 'SHA-256' },
    material,
    256,
  )
  return bytesToHex(new Uint8Array(derived))
}

function setCurrentAccount(account: LocalAccount) {
  localStorage.setItem(SESSION_KEY, account.id)
  emitAuthChange()
}

function normalizeGmailAddress(email: string): string {
  const normalizedEmail = email.trim().toLowerCase()
  if (!/^[^\s@]+@gmail\.com$/.test(normalizedEmail)) {
    throw new Error('Email address must end with @gmail.com.')
  }
  return normalizedEmail
}

export async function registerLocalAccount(fullName: string, email: string, password: string): Promise<void> {
  const normalizedEmail = normalizeGmailAddress(email)
  const normalizedName = fullName.trim()
  if (!normalizedName) throw new Error('Enter your full name.')
  if (
    password.length < 8 ||
    !/[A-Z]/.test(password) ||
    !/\d/.test(password) ||
    !/[^A-Za-z0-9\s]/.test(password)
  ) {
    throw new Error('Password must be at least 8 characters and include an uppercase letter, a number, and a symbol.')
  }

  const accounts = readAccounts()
  if (accounts.some((account) => account.email === normalizedEmail)) {
    throw new Error('An account with this email already exists on this browser. Log in instead.')
  }

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const account: LocalAccount = {
    id: crypto.randomUUID(),
    email: normalizedEmail,
    full_name: normalizedName,
    salt: bytesToHex(salt),
    password_hash: await hashPassword(password, salt),
    created_at: new Date().toISOString(),
  }
  accounts.push(account)
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts))
  setCurrentAccount(account)
}

export async function loginLocalAccount(email: string, password: string): Promise<void> {
  const normalizedEmail = normalizeGmailAddress(email)
  if (!password) throw new Error('Enter your password.')
  const account = readAccounts().find((savedAccount) => savedAccount.email === normalizedEmail)
  if (!account) throw new Error('No local account was found for this email. Sign up on this browser first.')

  const suppliedHash = await hashPassword(password, hexToBytes(account.salt))
  if (suppliedHash !== account.password_hash) throw new Error('The password is incorrect.')
  setCurrentAccount(account)
}

export function logoutLocalAccount() {
  localStorage.removeItem(SESSION_KEY)
  emitAuthChange()
}

export function getLocalProfile(userId: string): ProfileRecord | null {
  return readProfiles()[userId] ?? null
}

function createEmptyProfile(user: LocalUser): ProfileRecord {
  return {
    id: user.id,
    email: user.email,
    full_name: user.user_metadata.full_name,
    class10_board: '',
    class10_year: '',
    class10_result: '',
    inter_status: '',
    inter_stream: '',
    inter_result: '',
    higher_study_status: '',
    higher_course: '',
    higher_field: '',
    resume_text: '',
    resume_id: null,
    resume_file_name: null,
    personal_details: { ...emptyPersonalDetails },
    documents: [],
    updated_at: new Date().toISOString(),
  }
}

function writeProfiles(profiles: Record<string, ProfileRecord>) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profiles))
}

export function saveLocalPersonalDetails(user: LocalUser, personalDetails: PersonalDetails): ProfileRecord {
  const profiles = readProfiles()
  const existing = profiles[user.id] ?? createEmptyProfile(user)
  const profile: ProfileRecord = {
    ...existing,
    personal_details: personalDetails,
    updated_at: new Date().toISOString(),
  }
  profiles[user.id] = profile
  writeProfiles(profiles)
  return profile
}

function openResumeDatabase(): Promise<IDBDatabase> {
  if (!('indexedDB' in window)) return Promise.reject(new Error('This browser does not support local file storage.'))

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 3)
    let blocked = false
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(RESUME_STORE)) database.createObjectStore(RESUME_STORE)
      if (!database.objectStoreNames.contains(PROFILE_DOCUMENT_STORE)) database.createObjectStore(PROFILE_DOCUMENT_STORE)
      if (!database.objectStoreNames.contains(PERSONAL_VAULT_STORE)) database.createObjectStore(PERSONAL_VAULT_STORE)
    }
    request.onsuccess = () => {
      if (blocked) request.result.close()
      else resolve(request.result)
    }
    request.onerror = () => reject(request.error ?? new Error('Could not open local file storage.'))
    request.onblocked = () => {
      blocked = true
      reject(new Error('Local file storage is blocked by another browser tab. Close older Pathwise tabs and try again.'))
    }
  })
}

function writeResumeFile(mode: IDBTransactionMode, id: string, file?: Blob): Promise<void> {
  return openResumeDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE, mode)
    const store = transaction.objectStore(RESUME_STORE)
    if (file) store.put(file, id)
    else store.delete(id)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not update local resume storage.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Local resume storage was interrupted.'))
    }
  }))
}

export function getLocalResumeFile(id: string): Promise<Blob | null> {
  return openResumeDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(RESUME_STORE, 'readonly')
    const request = transaction.objectStore(RESUME_STORE).get(id)
    let file: Blob | null = null
    request.onsuccess = () => {
      file = request.result instanceof Blob ? request.result : null
    }
    transaction.oncomplete = () => {
      database.close()
      resolve(file)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not read the saved resume.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Reading the saved resume was interrupted.'))
    }
  }))
}

function writeProfileDocumentFile(mode: IDBTransactionMode, id: string, file?: Blob): Promise<void> {
  return openResumeDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(PROFILE_DOCUMENT_STORE, mode)
    const store = transaction.objectStore(PROFILE_DOCUMENT_STORE)
    if (file) store.put(file, id)
    else store.delete(id)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not update local document storage.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Local document storage was interrupted.'))
    }
  }))
}

export function getLocalProfileDocumentFile(id: string): Promise<Blob | null> {
  return openResumeDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(PROFILE_DOCUMENT_STORE, 'readonly')
    const request = transaction.objectStore(PROFILE_DOCUMENT_STORE).get(id)
    let file: Blob | null = null
    request.onsuccess = () => {
      file = request.result instanceof Blob ? request.result : null
    }
    transaction.oncomplete = () => {
      database.close()
      resolve(file)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not read the saved document.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Reading the saved document was interrupted.'))
    }
  }))
}

export async function saveLocalProfileDocument(
  user: LocalUser,
  category: ProfileDocumentCategory,
  file: File,
): Promise<{ profile: ProfileRecord; document: StoredProfileDocument }> {
  const extension = file.name.toLowerCase().split('.').pop()
  const allowedTypes: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
  }
  const expectedType = extension ? allowedTypes[extension] : undefined
  if (!expectedType || (file.type && file.type !== expectedType)) {
    throw new Error('Choose a PDF, JPG, JPEG, or PNG document.')
  }
  if (file.size === 0 || file.size > PROFILE_DOCUMENT_LIMIT) {
    throw new Error('Each document must be smaller than 10 MB and cannot be empty.')
  }

  const profiles = readProfiles()
  const previous = profiles[user.id] ?? createEmptyProfile(user)
  const document: StoredProfileDocument = {
    id: `${user.id}:document:${crypto.randomUUID()}`,
    file_name: file.name,
    category,
    content_type: file.type || expectedType,
    size: file.size,
    added_at: new Date().toISOString(),
  }

  await writeProfileDocumentFile('readwrite', document.id, file)
  const profile: ProfileRecord = {
    ...previous,
    documents: [...(previous.documents ?? []), document],
    updated_at: new Date().toISOString(),
  }
  try {
    profiles[user.id] = profile
    writeProfiles(profiles)
  } catch (error) {
    try {
      await writeProfileDocumentFile('readwrite', document.id)
    } catch (cleanupError) {
      const detail = cleanupError instanceof Error ? cleanupError.message : 'Unknown storage error.'
      throw new Error(`${error instanceof Error ? error.message : 'Could not save your profile.'} The uploaded document cleanup also failed: ${detail}`)
    }
    throw error
  }
  return { profile, document }
}

export async function removeLocalProfileDocument(
  userId: string,
  documentId: string,
): Promise<{ profile: ProfileRecord; cleanupWarning: string }> {
  const profiles = readProfiles()
  const previous = profiles[userId]
  if (!previous) throw new Error('The saved profile could not be found.')
  const document = (previous.documents ?? []).find((item) => item.id === documentId)
  if (!document) throw new Error('The saved document could not be found.')

  const profile: ProfileRecord = {
    ...previous,
    documents: (previous.documents ?? []).filter((item) => item.id !== documentId),
    updated_at: new Date().toISOString(),
  }
  profiles[userId] = profile
  writeProfiles(profiles)

  let cleanupWarning = ''
  try {
    await writeProfileDocumentFile('readwrite', documentId)
  } catch (error) {
    cleanupWarning = ` The document file could not be removed from browser storage: ${error instanceof Error ? error.message : 'Unknown storage error.'}`
  }
  return { profile, cleanupWarning }
}

function requireSecureCrypto() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure browser cryptography is unavailable. Use localhost or HTTPS to unlock this vault.')
  }
}

async function deriveVaultKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  requireSecureCrypto()
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey'],
  )
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: Uint8Array.from(salt).buffer, iterations: VAULT_KDF_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
}

async function encryptVaultVerifier(key: CryptoKey): Promise<{ iv: string; ciphertext: string }> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: bytesToArrayBuffer(iv) },
    key,
    bytesToArrayBuffer(new TextEncoder().encode(VAULT_VERIFIER)),
  )
  return { iv: bytesToHex(iv), ciphertext: bytesToHex(new Uint8Array(ciphertext)) }
}

export async function createLocalPersonalDocumentVault(
  user: LocalUser,
  passphrase: string,
): Promise<{ profile: ProfileRecord; key: CryptoKey }> {
  if (passphrase.length < 12) throw new Error('Use a unique passphrase with at least 12 characters.')
  const profiles = readProfiles()
  const existing = profiles[user.id] ?? createEmptyProfile(user)
  if (existing.personal_document_vault) throw new Error('A personal-document vault already exists for this account.')

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const key = await deriveVaultKey(passphrase, salt)
  const verifier = await encryptVaultVerifier(key)
  const vault: PersonalDocumentVaultConfig = {
    version: 1,
    salt: bytesToHex(salt),
    verification_iv: verifier.iv,
    verification_ciphertext: verifier.ciphertext,
  }
  const profile: ProfileRecord = {
    ...existing,
    personal_document_vault: vault,
    personal_documents: existing.personal_documents ?? [],
    updated_at: new Date().toISOString(),
  }
  profiles[user.id] = profile
  writeProfiles(profiles)
  return { profile, key }
}

export async function unlockLocalPersonalDocumentVault(
  userId: string,
  passphrase: string,
): Promise<CryptoKey> {
  const profile = getLocalProfile(userId)
  const vault = profile?.personal_document_vault
  if (!vault) throw new Error('Create a personal-document vault before unlocking it.')

  const key = await deriveVaultKey(passphrase, hexToBytes(vault.salt))
  try {
    const verifier = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: bytesToArrayBuffer(hexToBytes(vault.verification_iv)) },
      key,
      bytesToArrayBuffer(hexToBytes(vault.verification_ciphertext)),
    )
    if (new TextDecoder().decode(verifier) !== VAULT_VERIFIER) {
      throw new Error('That passphrase did not unlock the vault.')
    }
  } catch {
    throw new Error('That passphrase did not unlock the vault.')
  }
  return key
}

type PersonalDocumentPayloadHeader = {
  file_name: string
  category: PersonalDocumentCategory
  content_type: string
}

function isPersonalDocumentCategory(value: unknown): value is PersonalDocumentCategory {
  return value === 'aadhaar' ||
    value === 'passport' ||
    value === 'ration_card' ||
    value === 'parent_aadhaar' ||
    value === 'parent_passport' ||
    value === 'bank_passbook' ||
    value === 'voter_id'
}

async function encryptPersonalDocument(
  file: File,
  category: PersonalDocumentCategory,
  key: CryptoKey,
): Promise<Blob> {
  const header = new TextEncoder().encode(JSON.stringify({
    file_name: file.name,
    category,
    content_type: file.type || 'application/octet-stream',
  } satisfies PersonalDocumentPayloadHeader))
  const fileData = new Uint8Array(await file.arrayBuffer())
  const plaintext = new Uint8Array(4 + header.length + fileData.length)
  new DataView(plaintext.buffer).setUint32(0, header.length)
  plaintext.set(header, 4)
  plaintext.set(fileData, 4 + header.length)

  const iv = crypto.getRandomValues(new Uint8Array(12))
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: bytesToArrayBuffer(iv) },
    key,
    plaintext.buffer,
  )
  return new Blob([iv, ciphertext], { type: 'application/octet-stream' })
}

async function decryptPersonalDocument(
  encryptedFile: Blob,
  id: string,
  addedAt: string,
  key: CryptoKey,
): Promise<{ info: PersonalDocumentInfo; file: Blob }> {
  const encoded = new Uint8Array(await encryptedFile.arrayBuffer())
  if (encoded.length <= 12) throw new Error(`Saved document ${id} is incomplete.`)
  const iv = encoded.slice(0, 12)
  const ciphertext = encoded.slice(12)
  const plaintext = new Uint8Array(await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: bytesToArrayBuffer(iv) },
    key,
    bytesToArrayBuffer(ciphertext),
  ))
  if (plaintext.length < 4) throw new Error(`Saved document ${id} has invalid encrypted metadata.`)

  const headerLength = new DataView(plaintext.buffer, plaintext.byteOffset, plaintext.byteLength).getUint32(0)
  if (headerLength === 0 || headerLength > plaintext.length - 4) {
    throw new Error(`Saved document ${id} has invalid encrypted metadata.`)
  }

  let header: unknown
  try {
    header = JSON.parse(new TextDecoder().decode(plaintext.slice(4, 4 + headerLength)))
  } catch {
    throw new Error(`Saved document ${id} has unreadable encrypted metadata.`)
  }
  if (typeof header !== 'object' || header === null || Array.isArray(header)) {
    throw new Error(`Saved document ${id} has invalid encrypted metadata.`)
  }
  const metadata = header as Record<string, unknown>
  if (
    typeof metadata.file_name !== 'string' ||
    !isPersonalDocumentCategory(metadata.category) ||
    typeof metadata.content_type !== 'string'
  ) {
    throw new Error(`Saved document ${id} has invalid encrypted metadata.`)
  }

  const fileData = plaintext.slice(4 + headerLength)
  return {
    info: {
      id,
      file_name: metadata.file_name,
      category: metadata.category,
      content_type: metadata.content_type,
      size: fileData.length,
      added_at: addedAt,
    },
    file: new Blob([fileData], { type: metadata.content_type }),
  }
}

function writePersonalVaultFile(mode: IDBTransactionMode, id: string, file?: Blob): Promise<void> {
  return openResumeDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(PERSONAL_VAULT_STORE, mode)
    const store = transaction.objectStore(PERSONAL_VAULT_STORE)
    if (file) store.put(file, id)
    else store.delete(id)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not update encrypted document storage.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Encrypted document storage was interrupted.'))
    }
  }))
}

function getPersonalVaultFile(id: string): Promise<Blob | null> {
  return openResumeDatabase().then((database) => new Promise((resolve, reject) => {
    const transaction = database.transaction(PERSONAL_VAULT_STORE, 'readonly')
    const request = transaction.objectStore(PERSONAL_VAULT_STORE).get(id)
    let file: Blob | null = null
    request.onsuccess = () => {
      file = request.result instanceof Blob ? request.result : null
    }
    transaction.oncomplete = () => {
      database.close()
      resolve(file)
    }
    transaction.onerror = () => {
      database.close()
      reject(transaction.error ?? new Error('Could not read the encrypted document.'))
    }
    transaction.onabort = () => {
      database.close()
      reject(transaction.error ?? new Error('Reading the encrypted document was interrupted.'))
    }
  }))
}

export async function listLocalPersonalDocuments(
  userId: string,
  key: CryptoKey,
): Promise<PersonalDocumentInfo[]> {
  const profile = getLocalProfile(userId)
  if (!profile?.personal_document_vault) throw new Error('The personal-document vault is not set up.')
  const pointers = profile.personal_documents ?? []
  const documents = await Promise.all(pointers.map(async (pointer) => {
    const encryptedFile = await getPersonalVaultFile(pointer.id)
    if (!encryptedFile) throw new Error(`The encrypted file for document ${pointer.id} is missing from this browser.`)
    try {
      const { info } = await decryptPersonalDocument(encryptedFile, pointer.id, pointer.added_at, key)
      return info
    } catch (error) {
      throw new Error(error instanceof Error ? error.message : `Could not decrypt saved document ${pointer.id}.`)
    }
  }))
  return documents
}

export async function saveLocalPersonalDocument(
  user: LocalUser,
  category: PersonalDocumentCategory,
  file: File,
  key: CryptoKey,
): Promise<{ profile: ProfileRecord; document: PersonalDocumentInfo }> {
  const extension = file.name.toLowerCase().split('.').pop()
  const allowedTypes: Record<string, string> = {
    pdf: 'application/pdf',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
  }
  const expectedType = extension ? allowedTypes[extension] : undefined
  if (!expectedType || (file.type && file.type !== expectedType)) {
    throw new Error('Choose a PDF, JPG, JPEG, or PNG document.')
  }
  if (file.size === 0 || file.size > PROFILE_DOCUMENT_LIMIT) {
    throw new Error('Each document must be smaller than 10 MB and cannot be empty.')
  }

  const profiles = readProfiles()
  const previous = profiles[user.id]
  if (!previous?.personal_document_vault) throw new Error('Create and unlock the personal-document vault first.')
  const id = `${user.id}:vault:${crypto.randomUUID()}`
  const addedAt = new Date().toISOString()
  const encryptedFile = await encryptPersonalDocument(file, category, key)
  await writePersonalVaultFile('readwrite', id, encryptedFile)

  const pointer: PersonalDocumentPointer = { id, added_at: addedAt }
  const profile: ProfileRecord = {
    ...previous,
    personal_documents: [...(previous.personal_documents ?? []), pointer],
    updated_at: new Date().toISOString(),
  }
  try {
    profiles[user.id] = profile
    writeProfiles(profiles)
  } catch (error) {
    try {
      await writePersonalVaultFile('readwrite', id)
    } catch (cleanupError) {
      const detail = cleanupError instanceof Error ? cleanupError.message : 'Unknown storage error.'
      throw new Error(`${error instanceof Error ? error.message : 'Could not save your profile.'} Encrypted file cleanup also failed: ${detail}`)
    }
    throw error
  }

  return {
    profile,
    document: {
      id,
      file_name: file.name,
      category,
      content_type: file.type || expectedType,
      size: file.size,
      added_at: addedAt,
    },
  }
}

export async function getLocalPersonalDocumentFile(
  userId: string,
  document: PersonalDocumentInfo,
  key: CryptoKey,
): Promise<Blob> {
  const profile = getLocalProfile(userId)
  if (!profile?.personal_documents?.some((item) => item.id === document.id)) {
    throw new Error('This document is not part of the current profile.')
  }
  const encryptedFile = await getPersonalVaultFile(document.id)
  if (!encryptedFile) throw new Error(`The encrypted file for “${document.file_name}” is missing from this browser.`)
  return (await decryptPersonalDocument(encryptedFile, document.id, document.added_at, key)).file
}

export async function removeLocalPersonalDocument(
  userId: string,
  documentId: string,
): Promise<{ profile: ProfileRecord; cleanupWarning: string }> {
  const profiles = readProfiles()
  const previous = profiles[userId]
  if (!previous?.personal_documents?.some((item) => item.id === documentId)) {
    throw new Error('The saved personal document could not be found.')
  }
  const profile: ProfileRecord = {
    ...previous,
    personal_documents: previous.personal_documents.filter((item) => item.id !== documentId),
    updated_at: new Date().toISOString(),
  }
  profiles[userId] = profile
  writeProfiles(profiles)

  let cleanupWarning = ''
  try {
    await writePersonalVaultFile('readwrite', documentId)
  } catch (error) {
    cleanupWarning = ` The encrypted file could not be removed from browser storage: ${error instanceof Error ? error.message : 'Unknown storage error.'}`
  }
  return { profile, cleanupWarning }
}

export async function saveLocalProfile(
  user: LocalUser,
  input: LocalProfileInput,
  selectedResume: File | null,
  previousResumeId: string | null,
  resumeRemoved: boolean,
): Promise<{ profile: ProfileRecord; cleanupWarning: string }> {
  const profiles = readProfiles()
  const previousProfile = profiles[user.id]
  const nextResumeId = selectedResume ? `${user.id}:${crypto.randomUUID()}` : resumeRemoved ? null : previousResumeId
  if (selectedResume && nextResumeId) await writeResumeFile('readwrite', nextResumeId, selectedResume)

  const profile: ProfileRecord = {
    id: user.id,
    email: user.email,
    full_name: user.user_metadata.full_name,
    class10_board: input.class10Board,
    class10_year: input.class10Year,
    class10_result: input.class10Result,
    inter_status: input.interStatus,
    inter_stream: input.interStream,
    inter_result: input.interResult,
    higher_study_status: input.higherStudyStatus,
    higher_course: input.higherCourse,
    higher_field: input.higherField,
    resume_text: input.resumeText,
    resume_id: nextResumeId,
    resume_file_name: selectedResume ? selectedResume.name : resumeRemoved ? null : previousProfile?.resume_file_name ?? null,
    personal_details: previousProfile?.personal_details ?? { ...emptyPersonalDetails },
    documents: previousProfile?.documents ?? [],
    personal_document_vault: previousProfile?.personal_document_vault,
    personal_documents: previousProfile?.personal_documents ?? [],
    updated_at: new Date().toISOString(),
  }

  try {
    profiles[user.id] = profile
    writeProfiles(profiles)
  } catch (error) {
    if (selectedResume && nextResumeId) {
      try {
        await writeResumeFile('readwrite', nextResumeId)
      } catch (cleanupError) {
        const detail = cleanupError instanceof Error ? cleanupError.message : 'Unknown storage error.'
        throw new Error(`${error instanceof Error ? error.message : 'Could not save your profile.'} The new resume cleanup also failed: ${detail}`)
      }
    }
    throw error
  }

  let cleanupWarning = ''
  if (previousResumeId && previousResumeId !== nextResumeId) {
    try {
      await writeResumeFile('readwrite', previousResumeId)
    } catch (error) {
      cleanupWarning = ` The previous resume could not be removed from this browser: ${error instanceof Error ? error.message : 'Unknown storage error.'}`
    }
  }

  return { profile, cleanupWarning }
}
