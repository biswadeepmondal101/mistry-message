"use client";

import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { messageSchema } from "@/schemas/messageSchema";
import { ApiResponce } from "@/types/ApiResponse";
import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import { Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

const Page = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const params = useParams<{ username: string }>();

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      content: "",
    },
  });

  const onSubmit = async (data: z.infer<typeof messageSchema>) => {
    setIsSubmitting(true);
    try {
      const res = await axios.post<ApiResponce>("/api/send-message", {
        username: params.username,
        content: data.content,
      });
      console.log(res.data);
      toast.success("Message sent successfully", {
        description: res.data.message,
      });
      form.reset();
    } catch (error) {
      console.error("Error sending message:", error);
      const err = error as AxiosError<ApiResponce>;
      toast.error("Message sending failed", {
        description: err.response?.data.message ?? "Error in sending message",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white rounded w-full max-w-6xl">
        <h1 className="text-4xl font-bold mb-4">Public Profile Link</h1>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FieldGroup>
            <Controller
              name="content"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel>
                    Send Anonymous Message @{params.username}
                  </FieldLabel>
                  <Input
                    {...field}
                    placeholder="write your anonymous message here"
                    value={field.value || ""}
                  />
                  <FieldError>
                    {form.formState.errors.content?.message}
                  </FieldError>
                </Field>
              )}
            />
          </FieldGroup>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" /> : "send"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default Page;
