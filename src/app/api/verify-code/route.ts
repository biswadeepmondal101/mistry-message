import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";

export async function POST(request: Request) {
  await dbConnect();

  try {
    const { username, verifyCode } = await request.json();

    const user = await UserModel.findOne({ username });

    if (!user) {
      return Response.json(
        { success: false, message: "User not found" },
        { status: 400 },
      );
    }
    const isCodeValid = user.verifyCode === verifyCode;
    const isCodeNotExpired = user.verifyCodeExpire > new Date();
    if (isCodeValid && isCodeNotExpired) {
      user.isVerified = true;
      await user.save();
      return Response.json(
        { success: true, message: "User verified successfully" },
        { status: 200 },
      );
    } else if (!isCodeValid) {
      return Response.json(
        { success: false, message: "Incorrect verification code" },
        { status: 400 },
      );
    } else {
      return Response.json(
        {
          success: false,
          message: "Verification code has expired. Please request a new one",
        },
        { status: 400 },
      );
    }
  } catch (error) {
    console.error("Error in verifying code:", error);
    return Response.json(
      { success: false, message: "Error in verifying code" },
      { status: 500 },
    );
  }
}
