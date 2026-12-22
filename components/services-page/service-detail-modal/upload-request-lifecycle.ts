export interface AbortableUploadRequest {
  readonly readyState: number
  abort(): void
}

const REQUEST_DONE_STATE = 4

export function createUploadRequestLifecycle() {
  let requestId = 0
  let activeRequest: AbortableUploadRequest | null = null

  const cancel = () => {
    requestId += 1
    const request = activeRequest
    activeRequest = null
    if (request && request.readyState !== REQUEST_DONE_STATE) request.abort()
  }

  return {
    begin() {
      cancel()
      return requestId
    },
    isCurrent(candidateId: number) {
      return candidateId === requestId
    },
    attach(candidateId: number, request: AbortableUploadRequest) {
      if (candidateId !== requestId) {
        if (request.readyState !== REQUEST_DONE_STATE) request.abort()
        return false
      }
      activeRequest = request
      return true
    },
    finish(candidateId: number) {
      if (candidateId !== requestId) return false
      activeRequest = null
      requestId += 1
      return true
    },
    cancel,
  }
}

export function isUploadRequestCurrent(
  requestIsCurrent: boolean,
  requestServiceKey: string | null,
  activeServiceKey: string | null,
) {
  return requestIsCurrent && requestServiceKey !== null && requestServiceKey === activeServiceKey
}
