import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { senderId } = await req.json();

    const trimmedSenderId = senderId?.trim();

    if (!trimmedSenderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Sender Id is required",
        },
        { status: 400 }
      );
    }

    const drafts = await prisma.email.findMany({
      where: {
        senderId: trimmedSenderId,
        type: "DRAFT",
      },
      orderBy: {
        updatedAt: "desc",
      },
    });

    return NextResponse.json(
      {
        success: true,
        count: drafts.length,
        drafts,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
      },
      { status: 500 }
    );
  }
}