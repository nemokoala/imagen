import { NextResponse } from "next/server";
import { readJsonBody } from "@/lib/http/requestBody";
import { checkAdminRole } from "@/lib/server-utils";
import { attendanceService } from "@/lib/services/attendance/attendanceService";
import { errorHandler } from "@/lib/errors/errorHandler";

export const runtime = "nodejs";

export async function GET() {
  try {
    await checkAdminRole();

    const [settings, stats] = await Promise.all([
      attendanceService.getSettings(),
      attendanceService.getAdminStats(),
    ]);

    return NextResponse.json({ settings, stats });
  } catch (error) {
    return errorHandler(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await checkAdminRole();

    const body = await readJsonBody(request);
    const updatedSettings = await attendanceService.updateSettings(body);
    return NextResponse.json(updatedSettings);
  } catch (error) {
    return errorHandler(error);
  }
}
