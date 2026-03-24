"use client";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { verifySchema } from "@/schemas/verifySchema";
import { ApiResponce } from "@/types/ApiResponse";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import axios, { AxiosError } from "axios";
import { Loader2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const VerifyPage = () => {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const form = useForm<z.infer<typeof verifySchema>>({
    resolver: zodResolver(verifySchema),
  });

  const [isVerifying, setIsVerifying] = useState(false);

  const onSubmit = async (data: z.infer<typeof verifySchema>) => {
    console.log(data);
    setIsVerifying(true);
    try {
      const res = await axios.post<ApiResponce>("/api/verify-code", {
        username: params.username,
        verifyCode: data.code,
      });
      toast.success("Verification Success", {
        description: res.data.message,
      });
      router.push(`/sign-in`);
    } catch (error) {
      console.error("Error verifying:", error);
      const err = error as AxiosError<ApiResponce>;
      toast.error("Verification Failed", {
        description: err.response?.data.message ?? "Error in verifying",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-800">
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-500 rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
            Verify Your Account
          </h1>
          <p className="mb-4">Please enter the verification code</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FieldGroup>
            <Controller
              name="code"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Verification Code</FieldLabel>
                  <Input {...field} value={field.value || ""} />
                  <FieldError>{form.formState.errors.code?.message}</FieldError>
                </Field>
              )}
            />
          </FieldGroup>
          <Button type="submit" disabled={isVerifying}>
            {isVerifying ? <Loader2 className="animate-spin" /> : "Verify"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default VerifyPage;
