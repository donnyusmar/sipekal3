import { NextResponse } from "next/server";
import { db } from "@/db";
import { tickets } from "@/db/schema";
import { getServerSession } from "next-auth";
import { eq } from "drizzle-orm";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const data = await req.json();

    // Verify role permissions
    if (session.user.role === 'user') {
       return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updateData: any = {};
    if (data.status) updateData.status = data.status;
    if (data.assigneeId) updateData.assigneeId = data.assigneeId;
    if (data.notes) updateData.notes = data.notes;

    if (data.status === 'selesai') {
      updateData.resolvedAt = new Date();
    }

    const [updatedTicket] = await db.update(tickets)
      .set(updateData)
      .where(eq(tickets.id, id))
      .returning();

    return NextResponse.json(updatedTicket);
  } catch (error) {
    console.error("Error updating ticket:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
