import type { HubId } from "@/lib/data"

const DET_FRAMEWORK_HUBS: readonly HubId[] = ["design", "eservice", "tech"]

export function isDetFrameworkHub(hubId: HubId): boolean {
  return DET_FRAMEWORK_HUBS.includes(hubId)
}
