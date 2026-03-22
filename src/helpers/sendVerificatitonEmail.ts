import { Resend } from "resend";
import VerificationEmail from "../../emails/verificationEmail";
import { ApiResponce } from "@/types/ApiResponse";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string,
): Promise<ApiResponce> {
  try {
    const res = await resend.emails.send({
      from: "Acme <onboarding@resend.dev>",
      to: email,
      subject: "Mestry Message | Verification Code",
      react: VerificationEmail({ username, otp: verifyCode }),
    });

    return { success: true, message: "Email sent successfully" };
  } catch (emailerr) {
    console.log("Error in sending email", emailerr);
    return { success: false, message: "Error in sending email" };
  }
}
