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

    console.log(senderId, to, subject, emailBody);
    senderId = senderId?.trim();
    to = to?.trim()?.toLowerCase();
    subject = subject?.trim() || null;
    emailBody = emailBody?.trim();

    if (!senderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Sender id is required",
        },
        { status: 400 }
      );
    }

    if (!to) {
      return NextResponse.json(
        {
          success: false,
          message: "Recipient email is required",
        },
        { status: 400 }
      );
    }

    if (!emailBody) {
      return NextResponse.json(
        {
          success: false,
          message: "Email body is required",
        },
        { status: 400 }
      );
    }

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(to)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid recipient email",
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

    const email = await prisma.email.create({
      data: {
        senderId,
        to,
        subject,
        body: emailBody,
        type: "REGULAR",
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Email sent successfully",
        email,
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