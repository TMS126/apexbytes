import { NextRequest, NextResponse } from "next/server"
import {
  listEserviceUpdateProposals,
  updateEserviceProposalStatus,
} from "@/lib/eservice-update-monitor"
import { hasAdminUploadAccess } from "@/lib/upload-admin"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const NO_STORE = { "Cache-Control": "no-store" }

function unauthorized() {
  return NextResponse.json({ error: "Unauthorized." }, { status: 401, headers: NO_STORE })
}

export async function GET(request: NextRequest) {
  if (!hasAdminUploadAccess(request)) return unauthorized()

  try {
    const requestedLimit = Number(request.nextUrl.searchParams.get("limit") ?? "100")
    const limit = Number.isSafeInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 100) : 100
    const proposals = await listEserviceUpdateProposals(limit)
    return NextResponse.json({ proposals }, { headers: NO_STORE })
  } catch (error) {
    console.error("Eservices proposal retrieval failed.", error)
    return NextResponse.json({ error: "Unable to retrieve eServices proposals." }, { status: 500, headers: NO_STORE })
  }
}

export async function POST(request: NextRequest) {
  if (!hasAdminUploadAccess(request)) return unauthorized()

  try {
    const body = (await request.json()) as { proposalId?: unknown; status?: unknown }
    if (typeof body.proposalId !== "string" || (body.status !== "reviewed" && body.status !== "dismissed")) {
      return NextResponse.json({ error: "Invalid proposal status request." }, { status: 400, headers: NO_STORE })
    }

    const updated = await updateEserviceProposalStatus(body.proposalId, body.status)
    if (!updated) return NextResponse.json({ error: "Proposal not found." }, { status: 404, headers: NO_STORE })
    return NextResponse.json({ updated: true }, { headers: NO_STORE })
  } catch (error) {
    console.error("Eservices proposal status update failed.", error)
    return NextResponse.json({ error: "Unable to update the proposal status." }, { status: 500, headers: NO_STORE })
  }
}
