import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/options";
import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import mongoose from "mongoose";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ messageid: string }> },
) {
  await dbConnect();
  const session = await getServerSession(authOptions);
  const user = session?.user;
  const resolvedParams = await params;
  const messageId = resolvedParams.messageid;

  if (!session || !user) {
    return Response.json(
      { success: false, message: "User not found" },
      { status: 400 },
    );
  }

  const userId = new mongoose.Types.ObjectId(user._id);

  try {
    const updatedRes = await UserModel.updateOne(
      { _id: userId },
      { $pull: { messages: { _id: messageId } } },
    );

    if (updatedRes.modifiedCount === 0) {
      return Response.json(
        { success: false, message: "Message not found or already deleted" },
        { status: 400 },
      );
    }

    return Response.json(
      { success: true, message: "Message deleted successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error deleting message:", error);
    return Response.json(
      { success: false, message: "Error deleting message" },
      { status: 500 },
    );
  }
}
