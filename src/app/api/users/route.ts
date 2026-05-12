import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { getServerSession } from "next-auth";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user || session.user.role !== 'admin') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const role = searchParams.get('role');

    let query = db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
    }).from(users);

    if (role) {
      query = query.where(eq(users.role, role)) as any;
    }

    const result = await query;
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching users:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
