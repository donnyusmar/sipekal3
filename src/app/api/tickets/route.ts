import { NextResponse } from "next/server";
import { db } from "@/db";
import { tickets, users } from "@/db/schema";
import { getServerSession } from "next-auth";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let query = db.select({
      id: tickets.id,
      title: tickets.title,
      description: tickets.description,
      location: tickets.location,
      priority: tickets.priority,
      status: tickets.status,
      createdAt: tickets.createdAt,
      reporterName: users.name,
    }).from(tickets)
    .leftJoin(users, eq(tickets.reporterId, users.id))
    .orderBy(desc(tickets.createdAt));

    const result = await query;

    // Filter based on role
    let filteredResult = result;
    if (session.user.role === 'user') {
       const userWithId = session.user as any;
       const userTickets = await db.select({
            id: tickets.id,
            title: tickets.title,
            description: tickets.description,
            location: tickets.location,
            priority: tickets.priority,
            status: tickets.status,
            createdAt: tickets.createdAt,
            reporterName: users.name,
       }).from(tickets)
       .leftJoin(users, eq(tickets.reporterId, users.id))
       .where(eq(tickets.reporterId, userWithId.id))
       .orderBy(desc(tickets.createdAt));

       filteredResult = userTickets;
    } else if (session.user.role === 'teknisi') {
       const userWithId = session.user as any;
       const teknisiTickets = await db.select({
            id: tickets.id,
            title: tickets.title,
            description: tickets.description,
            location: tickets.location,
            priority: tickets.priority,
            status: tickets.status,
            createdAt: tickets.createdAt,
            reporterName: users.name,
       }).from(tickets)
       .leftJoin(users, eq(tickets.reporterId, users.id))
       .where(eq(tickets.assigneeId, userWithId.id))
       .orderBy(desc(tickets.createdAt));

       filteredResult = teknisiTickets;
    }

    return NextResponse.json(filteredResult);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession();
    if (!session?.user || session.user.role !== 'user') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await req.json();
    const userWithId = session.user as any;

    const [newTicket] = await db.insert(tickets).values({
      title: data.title,
      description: data.description,
      location: data.location,
      priority: data.priority,
      reporterId: userWithId.id,
    }).returning();

    return NextResponse.json(newTicket, { status: 201 });
  } catch (error) {
    console.error("Error creating ticket:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
