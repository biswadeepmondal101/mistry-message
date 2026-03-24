"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  const [messages, setMessages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [streamedText, setStreamedText] = useState("");

  const params = useParams<{ username: string }>();

  const form = useForm<z.infer<typeof messageSchema>>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      content: "",
    },
  });

  const handleMessageClick = (message: string) => {
    form.setValue("content", message);
  };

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

  const fetchSuggestedMessages = async () => {
    setIsLoading(true);
    setStreamedText("");
    setMessages([]);

    try {
      const response = await fetch("/api/suggest-messages", {
        method: "POST",
      });

      if (!response.body) throw new Error("No response body");

      console.log(response.body);
      // Read the stream
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        fullText += chunk;
        setStreamedText(fullText); // show live typing effect
      }

      // Parse the final result split by '||'
      const parsed = fullText
        .split("||")
        .map((q) => q.trim())
        .filter(Boolean);

      setMessages(parsed);
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      const err = error as AxiosError<ApiResponce>;
      toast.error("Message sending failed", {
        description: err.response?.data.message ?? "Error in sending message",
      });
    } finally {
      setIsLoading(false);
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
      <div className="max-w-xl mx-auto p-6 flex flex-col gap-4">
        <h2 className="text-xl font-semibold">AI Suggested Questions</h2>

        <Button onClick={fetchSuggestedMessages} disabled={isLoading}>
          {isLoading ? "Generating..." : "✨ Suggest Messages"}
        </Button>

        {/* Live streaming text */}
        {isLoading && streamedText && (
          <p className="text-sm text-gray-400 italic animate-pulse">
            {streamedText}
          </p>
        )}

        <Card>
          <CardHeader>
            <h3 className="text-xl font-semibold">Messages</h3>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            {messages.map((message, index) => (
              <Button
                key={index}
                className=" bg-slate-400 text-black mb-2 h-auto whitespace-normal py-2"
                onClick={() => handleMessageClick(message)}
              >
                {message}
              </Button>
            ))}
          </CardContent>
        </Card>
        <p>Tap any message to copy</p>
      </div>
    </div>
  );
};

export default Page;
