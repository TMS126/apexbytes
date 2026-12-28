import { describe, expect, it, vi } from "vitest"
import { createUploadRequestLifecycle, isUploadRequestCurrent } from "./upload-request-lifecycle"

function createPendingRequest() {
  let readyState = 1
  return {
    get readyState() {
      return readyState
    },
    abort: vi.fn(() => {
      readyState = 4
    }),
  }
}

describe("upload request lifecycle", () => {
  it("aborts and invalidates a pending request when its modal context ends", () => {
    const lifecycle = createUploadRequestLifecycle()
    const request = createPendingRequest()
    const requestId = lifecycle.begin()

    expect(lifecycle.attach(requestId, request)).toBe(true)
    expect(lifecycle.isCurrent(requestId)).toBe(true)

    lifecycle.cancel()

    expect(request.abort).toHaveBeenCalledOnce()
    expect(lifecycle.isCurrent(requestId)).toBe(false)
    expect(isUploadRequestCurrent(lifecycle.isCurrent(requestId), "print|Printing|Copies", null)).toBe(false)
  })

  it("aborts an older request before starting a newer one", () => {
    const lifecycle = createUploadRequestLifecycle()
    const firstRequest = createPendingRequest()
    const firstId = lifecycle.begin()
    lifecycle.attach(firstId, firstRequest)

    const secondRequest = createPendingRequest()
    const secondId = lifecycle.begin()
    lifecycle.attach(secondId, secondRequest)

    expect(firstRequest.abort).toHaveBeenCalledOnce()
    expect(lifecycle.isCurrent(firstId)).toBe(false)
    expect(lifecycle.isCurrent(secondId)).toBe(true)
    expect(secondRequest.abort).not.toHaveBeenCalled()
  })

  it("invalidates a completed request without aborting it", () => {
    const lifecycle = createUploadRequestLifecycle()
    const request = createPendingRequest()
    const requestId = lifecycle.begin()
    lifecycle.attach(requestId, request)

    expect(lifecycle.finish(requestId)).toBe(true)
    expect(lifecycle.isCurrent(requestId)).toBe(false)
    expect(request.abort).not.toHaveBeenCalled()
  })

  it("rejects a result whose originating service no longer matches the active service", () => {
    expect(isUploadRequestCurrent(true, "print|Printing|Copies", "doc|Scanning|Scan")).toBe(false)
    expect(isUploadRequestCurrent(true, "print|Printing|Copies", "print|Printing|Copies")).toBe(true)
    expect(isUploadRequestCurrent(false, "print|Printing|Copies", "print|Printing|Copies")).toBe(false)
  })
})
