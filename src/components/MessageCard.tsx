import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "./ui/button";
import { X } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { ApiResponce } from "@/types/ApiResponse";
import { Message } from "@/model/User";
import dayjs from "dayjs";

type Props = {
  message: Message;
  onMsgDelete: (messageId: string) => void;
};

export function MessageCard({ message, onMsgDelete }: Props) {
  const handleDeleteMsg = async () => {
    const res = await axios.delete<ApiResponce>(
      `/api/delete-message/${message._id.toString()}`,
    );
    toast(res.data.message);
    onMsgDelete(message._id.toString());
  };
  return (
    <Card className="w-[300px]">
      <CardHeader>
        <CardDescription>
          <div className="text-sm">
            {dayjs(message.createdAt).format("MMM D, YYYY h:mm A")}
          </div>
        </CardDescription>
        <CardAction>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <X className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Are you want to delete this?
                </AlertDialogTitle>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => handleDeleteMsg()}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardAction>
      </CardHeader>
      <CardContent className="">{message.content}</CardContent>
    </Card>
  );
}

export default MessageCard;
