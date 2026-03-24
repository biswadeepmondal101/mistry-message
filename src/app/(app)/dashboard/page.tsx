"use client";

import MessageCard from "@/components/MessageCard";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Message } from "@/model/User";
import { acceptMessageSchema } from "@/schemas/acceptMessageSchema";
import { ApiResponce } from "@/types/ApiResponse";
import { zodResolver } from "@hookform/resolvers/zod";
import axios, { AxiosError } from "axios";
import { Loader2, RefreshCcw } from "lucide-react";
import { set } from "mongoose";
import { User } from "next-auth";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

const Dashboard = () => {
  const [loading, setLoading] = useState(false);
  const [isSwitchLoading, setIsSwitchLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);

  const handleDeleteMessage = (messageId: string) => {
    setMessages(
      messages.filter((message) => message._id.toString() !== messageId),
    );
  };

  const { data: session } = useSession();

  const from = useForm({
    resolver: zodResolver(acceptMessageSchema),
  });

  const { register, watch, setValue } = from;

  const isAcceptingMessages = watch("isAcceptingMessages");

  const fetchAcceptMessage = useCallback(async () => {
    setIsSwitchLoading(true);
    try {
      const res = await axios.get<ApiResponce>("/api/accept-messages");
      setValue("isAcceptingMessages", res.data.isAcceptingMessages ?? false);
    } catch (error) {
      const err = error as AxiosError<ApiResponce>;
      toast.error("Failed to fetch accept messages", {
        description:
          err.response?.data.message ?? "Error in fetching accept messages",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  }, [setValue]);

  const fetchMessages = useCallback(async (refresh?: boolean) => {
    setLoading(true);
    setIsSwitchLoading(true);
    try {
      const res = await axios.get<ApiResponce>("/api/get-messages");
      setMessages(res.data.messages ?? []);
      if (refresh) {
        toast.success("Messages Refreshed", {
          description: res.data.message,
        });
      }
    } catch (error) {
      const err = error as AxiosError<ApiResponce>;
      toast.error("Failed to fetch messages", {
        description: err.response?.data.message ?? "Error in fetching messages",
      });
    } finally {
      setLoading(false);
      setIsSwitchLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session || !session.user) return;
    fetchMessages();
    fetchAcceptMessage();
  }, [session, setValue, fetchMessages, fetchAcceptMessage]);

  const handleSwitchToogle = async () => {
    setIsSwitchLoading(true);
    try {
      const res = await axios.post<ApiResponce>("/api/accept-messages", {
        isAcceptingMessages: !isAcceptingMessages,
      });
      setValue("isAcceptingMessages", !isAcceptingMessages);
      toast.success("Accepting messages status updated", {
        description: res.data.message,
      });
    } catch (error) {
      const err = error as AxiosError<ApiResponce>;
      toast.error("Failed to update accepting messages status", {
        description:
          err.response?.data.message ??
          "Error in updating accepting messages status",
      });
    } finally {
      setIsSwitchLoading(false);
    }
  };

  if (!session || !session?.user) return <div>You are not logged in</div>;

  const { username } = session?.user as User;
  const baseUrl = `${window.location.protocol}//${window.location.host}`;
  const profileUrl = `${baseUrl}/u/${username}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profileUrl);
    toast.success("Copied to clipboard");
  };

  return (
    <div className="my-8 mx-4 md:mx-8 lg:mx-auto p-6 bg-white rounded w-full max-w-6xl">
      <h1 className="text-4xl font-bold mb-4">User Dashboard</h1>

      <div className="mb-4">
        <h2 className="text-lg font-semibold mb-2">Copy Your Unique Link</h2>{" "}
        <div className="flex items-center">
          <input
            type="text"
            value={profileUrl}
            disabled
            className="input input-bordered w-full p-2 mr-2"
          />
          <Button onClick={copyToClipboard}>Copy</Button>
        </div>
      </div>

      <div className="mb-4">
        <Switch
          {...register("isAcceptingMessages")}
          checked={isAcceptingMessages}
          onCheckedChange={handleSwitchToogle}
          disabled={isSwitchLoading}
        />
        <span className="ml-2">
          Accept Messages: {isAcceptingMessages ? "On" : "Off"}
        </span>
      </div>
      <Separator />

      <Button
        className="mt-4"
        variant="outline"
        onClick={(e) => {
          e.preventDefault();
          fetchMessages(true);
        }}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <RefreshCcw className="h-4 w-4" />
        )}
      </Button>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-6">
        {messages.length > 0 ? (
          messages.map((message, index) => (
            <MessageCard
              key={message._id.toString()}
              message={message}
              onMsgDelete={handleDeleteMessage}
            />
          ))
        ) : (
          <p>No messages to display.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
