import { NextResponse } from "next/server"
import { listEserviceBellUpdates } from "@/lib/eservice-update-monitor"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const updates = await listEserviceBellUpdates()
    return NextResponse.json({ updates }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Public eServices notice retrieval failed.", error)
    // The static official notices remain available if the shared store is down.
    return NextResponse.json({ updates: [] }, { headers: { "Cache-Control": "no-store" } })
  }
}
