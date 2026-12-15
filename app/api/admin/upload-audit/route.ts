import { NextRequest, NextResponse } from "next/server"
import { getUploadAuditEvents, hasAdminUploadAccess } from "@/lib/upload-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  if (!hasAdminUploadAccess(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  try {
    const requestedLimit = Number(request.nextUrl.searchParams.get("limit") ?? "50")
    const limit = Number.isSafeInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 50
    const events = await getUploadAuditEvents(limit)
    return NextResponse.json({ events })
  } catch (error) {
    console.error("Upload audit retrieval failed.", error)
    return NextResponse.json({ error: "Unable to retrieve the upload audit log." }, { status: 500 })
  }
}
