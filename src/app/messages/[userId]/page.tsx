"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Send, MessageCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { createNotification } from "@/lib/notifications";

interface MessageItem {
  id: string;
  sender_id: string;
  receiver_id: string;
  property_id: number | null;
  message: string;
  read: boolean;
  created_at: string;
}

interface PropertyContext {
  id: number;
  title: string;
}

export default function ConversationPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const otherUserId = params.userId as string;
  const propertyId = searchParams.get("propertyId");
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const [user, setUser] = useState<any>(null);
  const [recipientName, setRecipientName] = useState("Host");
  const [property, setProperty] = useState<PropertyContext | null>(null);
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const propertyIdNumber = useMemo(() => (propertyId ? Number(propertyId) : null), [propertyId]);

  useEffect(() => {
    async function checkAuth() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.push("/login");
        return;
      }

      setUser(session.user);
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  useEffect(() => {
    async function fetchRecipient() {
      if (!otherUserId) return;

      const { data } = await supabase
        .from("user_profiles")
        .select("full_name")
        .eq("id", otherUserId)
        .single();

      if (data?.full_name) {
        setRecipientName(data.full_name);
      }
    }

    fetchRecipient();
  }, [otherUserId]);

  useEffect(() => {
    async function fetchProperty() {
      if (!propertyIdNumber) return;

      const { data } = await supabase
        .from("properties")
        .select("id, title")
        .eq("id", propertyIdNumber)
        .single();

      if (data) {
        setProperty({ id: data.id, title: data.title });
      }
    }

    fetchProperty();
  }, [propertyIdNumber]);

  useEffect(() => {
    if (!user?.id || !otherUserId) return;

    const fetchMessages = async () => {
      const { data: sentMessages } = await supabase
        .from("messages")
        .select("*")
        .eq("sender_id", user.id)
        .eq("receiver_id", otherUserId)
        .order("created_at", { ascending: true });

      const { data: receivedMessages } = await supabase
        .from("messages")
        .select("*")
        .eq("sender_id", otherUserId)
        .eq("receiver_id", user.id)
        .order("created_at", { ascending: true });

      const combined = [...(sentMessages || []), ...(receivedMessages || [])]
        .filter((message) => !propertyIdNumber || message.property_id === propertyIdNumber)
        .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());

      setMessages(combined as MessageItem[]);

      const unreadMessages = combined.filter(
        (message) => message.receiver_id === user.id && !message.read
      );

      if (unreadMessages.length) {
        await supabase
          .from("messages")
          .update({ read: true })
          .in(
            "id",
            unreadMessages.map((message) => message.id)
          );
      }
    };

    fetchMessages();

    const channel = supabase.channel(`conversation:${user.id}:${otherUserId}`);
    channel.on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "messages" },
      async (payload) => {
        const incoming = payload.new as MessageItem;
        if (
          incoming.sender_id === otherUserId &&
          incoming.receiver_id === user.id &&
          (!propertyIdNumber || incoming.property_id === propertyIdNumber)
        ) {
          setMessages((prev) => [...prev, incoming]);
          await createNotification(
            user.id,
            "New Message",
            `You received a new message from ${recipientName}`,
            "message"
          );
        }
      }
    );
    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, otherUserId, propertyIdNumber, recipientName]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user?.id || !newMessage.trim()) return;

    const payload = {
      sender_id: user.id,
      receiver_id: otherUserId,
      property_id: propertyIdNumber,
      message: newMessage.trim(),
      read: false,
    };

    const { data, error } = await supabase
      .from("messages")
      .insert([payload])
      .select("*")
      .single();

    if (error) {
      console.error("Error sending message:", error);
      return;
    }

    setMessages((prev) => [...prev, data as MessageItem]);
    setNewMessage("");

    await createNotification(
      otherUserId,
      "New Message",
      `You received a new message from ${user?.user_metadata?.full_name || user?.email || "a guest"}`,
      "message"
    );
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent" />
          <p className="text-gray-500">Loading conversation...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-80px)] max-w-6xl flex-col px-4 py-4 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between rounded-3xl border border-gray-200 bg-white px-4 py-3 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.back()}
            className="rounded-full p-2 text-gray-600 transition-colors hover:bg-gray-100"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="font-semibold text-gray-900">{recipientName}</h1>
            {property && (
              <p className="text-sm text-gray-500">{property.title}</p>
            )}
          </div>
        </div>
        <Link href="/messages" className="rounded-full bg-green-50 px-3 py-2 text-sm font-medium text-ethiopia-green">
          All chats
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto rounded-3xl border border-gray-200 bg-gray-50 p-4 shadow-inner">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <MessageCircle className="mb-3 h-12 w-12 text-gray-300" />
            <p className="text-lg font-semibold text-gray-900">Start the conversation</p>
            <p className="mt-2 text-sm text-gray-500">Send a friendly message to get things moving.</p>
          </div>
        ) : (
          messages.map((message) => {
            const isMine = message.sender_id === user?.id;
            return (
              <div key={message.id} className={`mb-3 flex ${isMine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                    isMine ? "bg-ethiopia-green text-white" : "bg-white text-gray-700"
                  }`}
                >
                  <p>{message.message}</p>
                  <p className={`mt-2 text-[11px] ${isMine ? "text-green-100" : "text-gray-400"}`}>
                    {new Date(message.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="mt-4 flex items-center gap-3 rounded-3xl border border-gray-200 bg-white p-3 shadow-sm">
        <input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 border-none bg-transparent text-sm outline-none"
        />
        <button type="submit" className="flex items-center gap-2 rounded-full bg-ethiopia-green px-4 py-2 text-sm font-semibold text-white transition-all hover:bg-green-700">
          <Send className="h-4 w-4" />
          Send
        </button>
      </form>
    </div>
  );
}
