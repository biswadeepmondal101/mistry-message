import dbConnect from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { z } from "zod";
import { usernameValidation } from "@/schemas/signupSchema";

const UsernameQuerySchema = z.object({
  username: usernameValidation,
});

export async function GET(request: Request) {
  await dbConnect();

  try {
    const { searchParams } = new URL(request.url);
    const queryParam = searchParams.get("username");

    if (!queryParam) {
      return Response.json({ error: "Username is required" }, { status: 400 });
    }
    const result = UsernameQuerySchema.safeParse({ username: queryParam });

    console.log("result", result);

    if (!result.success) {
      const errorMessages = result.error.format().username?._errors || [];
      return Response.json(
        {
          success: false,
          message:
            errorMessages?.length > 0
              ? errorMessages.join(", ")
              : "Invalid username",
        },
        { status: 400 },
      );
    }

    const { username } = result.data;
    const existingUser = await UserModel.findOne({
      username,
      isVerified: true,
    });

    if (existingUser) {
      return Response.json(
        { success: false, message: "Username already taken" },
        { status: 400 },
      );
    }

    return Response.json({ success: true, message: "Username is available" });
  } catch (error) {
    console.error("Error checking username:", error);
    return Response.json({ error: "Error checking username" }, { status: 500 });
  }
}
