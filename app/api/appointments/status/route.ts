import { NextResponse } from "next/server";
import { hasAppointmentBookingConfig } from "@/lib/server/appointments";

export function GET() {
  return NextResponse.json({ ready: hasAppointmentBookingConfig() }, { headers: { "Cache-Control": "no-store" } });
}
