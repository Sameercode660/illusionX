import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    let {
      senderId,
      to,
      subject,
      body: emailBody,
    } = body;

    senderId = senderId?.trim();
    to = to?.trim()?.toLowerCase() || null;
    subject = subject?.trim() || null;
    emailBody = emailBody?.trim() || null;

    if (!senderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Sender id is required",
        },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        id: senderId,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 }
      );
    }

    const draft = await prisma.email.create({
      data: {
        senderId,
        to,
        subject,
        body: emailBody,
        type: "DRAFT",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Draft saved successfully",
        draft,
      },
      { status: 201 }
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