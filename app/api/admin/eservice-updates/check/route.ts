import { NextRequest, NextResponse } from "next/server"
import { checkOfficialNoticeSources } from "@/lib/eservice-update-monitor"
import { hasCronAccess } from "@/lib/upload-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  if (!hasCronAccess(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: { "Cache-Control": "no-store" } })
  }

  try {
    const result = await checkOfficialNoticeSources()
    if (result.failedSources.length > 0) {
      console.warn("Some official eServices source checks failed.", result.failedSources)
    }
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Daily eServices source check failed.", error)
    return NextResponse.json({ error: "Unable to check the official eServices sources." }, { status: 500, headers: { "Cache-Control": "no-store" } })
  }
}
