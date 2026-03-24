"use client";

import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useDebounce } from "@uidotdev/usehooks";
import Link from "next/link";
import { toast } from "sonner";
import { signupSchema } from "@/schemas/signupSchema";
import axios, { AxiosError } from "axios";
import { ApiResponce } from "@/types/ApiResponse";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";

const signUpPage = () => {
  const [username, setUsername] = useState("");
  const [usernameMessage, setUsernameMessage] = useState("");
  const [isCheakingUsername, setIsCheckingUsername] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const debouncedUsername = useDebounce(username, 500);
  const router = useRouter();

  const form = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const checkUsernameUniqueness = async () => {
      if (debouncedUsername) {
        setIsCheckingUsername(true);
        setUsernameMessage("");
        try {
          const res = await axios.get(
            `/api/check-username-unique?username=${debouncedUsername}`,
          );
          setUsernameMessage(res.data.message);
        } catch (error) {
          const err = error as AxiosError<ApiResponce>;
          setUsernameMessage(
            err.response?.data.message ?? "Error in checking username",
          );
        } finally {
          setIsCheckingUsername(false);
        }
      }
    };

    checkUsernameUniqueness();
  }, [debouncedUsername]);

  const onSubmit = async (data: z.infer<typeof signupSchema>) => {
    setIsSubmitting(true);
    try {
      const res = await axios.post<ApiResponce>("/api/sign-up", data);
      toast.success("Signup Success", {
        description: res.data.message,
      });
      router.push(`/verify/${username}`);
    } catch (error) {
      console.error("Error signing up:", error);
      const err = error as AxiosError<ApiResponce>;
      toast.error("Signup Failed", {
        description: err.response?.data.message ?? "Error in signing up",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-800">
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-500 rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-4xl font-extrabold tracking-tight lg:text-5xl mb-6">
            Join True Feedback
          </h1>
          <p className="mb-4">Sign up to start your anonymous adventure</p>
        </div>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <FieldGroup>
            <Controller
              name="username"
              control={form.control}
              render={({ field }) => (
                <>
                  <FieldLabel>Username</FieldLabel>

                  <Input
                    type="text"
                    placeholder="Username"
                    {...field}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      field.onChange(e);
                    }}
                  />
                  {isCheakingUsername && (
                    <Loader2 className="animate-spin w-4 h-4" />
                  )}
                  {!isCheakingUsername && usernameMessage && (
                    <p
                      className={`text-sm ${
                        usernameMessage === "Username is available"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {usernameMessage}
                    </p>
                  )}
                </>
              )}
            />
            <Controller
              name="email"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Email</FieldLabel>
                  <Input type="email" {...field} />
                  <p className="text-muted text-gray-700 text-sm">
                    We will send you a verification code
                  </p>
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>Password</FieldLabel>
                  <Input type="password" {...field} name="password" />
                </Field>
              )}
            />
          </FieldGroup>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : "Sign Up"}
          </Button>
        </form>
        <p className="text-sm text-gray-100">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-blue-500 hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default signUpPage;
