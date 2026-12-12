export class DomainError extends Error {
  readonly code: string

  constructor(code: string, message: string, options?: { cause?: unknown }) {
    super(message, options)
    this.name = new.target.name
    this.code = code
  }
}

export class ValidationError extends DomainError {
  constructor(message: string, options?: { cause?: unknown }) {
    super('validation', message, options)
  }
}

export class NotFoundError extends DomainError {
  readonly entity: string
  readonly entityId: string

  constructor(entity: string, entityId: string) {
    super('not-found', `${entity} not found: ${entityId}`)
    this.entity = entity
    this.entityId = entityId
  }
}

export class DictionaryLoadError extends DomainError {
  constructor(message: string, options?: { cause?: unknown }) {
    super('dictionary-load', message, options)
  }
}

export type StorageErrorCode = 'quota' | 'blocked' | 'version' | 'unavailable' | 'unknown'

export class StorageError extends DomainError {
  readonly storageCode: StorageErrorCode

  constructor(storageCode: StorageErrorCode, message: string, options?: { cause?: unknown }) {
    super(`storage-${storageCode}`, message, options)
    this.storageCode = storageCode
  }
}

export type RecorderErrorCode =
  | 'unsupported'
  | 'insecure-context'
  | 'permission-denied'
  | 'no-device'
  | 'not-readable'
  | 'constraints'
  | 'max-duration'
  | 'cancelled'
  | 'unknown'

export class RecorderError extends DomainError {
  readonly recorderCode: RecorderErrorCode

  constructor(recorderCode: RecorderErrorCode, message: string, options?: { cause?: unknown }) {
    super(`recorder-${recorderCode}`, message, options)
    this.recorderCode = recorderCode
  }
}

export class PlaybackError extends DomainError {
  constructor(message: string, options?: { cause?: unknown }) {
    super('playback', message, options)
  }
}

export type PronunciationErrorCode =
  | 'missing-assets'
  | 'missing-syllable'
  | 'not-configured'
  | 'auth'
  | 'network'
  | 'quota'
  | 'unsupported'
  | 'unknown'

export class PronunciationError extends DomainError {
  readonly pronunciationCode: PronunciationErrorCode

  constructor(
    pronunciationCode: PronunciationErrorCode,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(`pronunciation-${pronunciationCode}`, message, options)
    this.pronunciationCode = pronunciationCode
  }
}
