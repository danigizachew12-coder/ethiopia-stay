"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, CalendarDays } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Conversation {
  id: string;
  userId: string;
  userName: string;
  propertyId: number | null;
  propertyTitle: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export default function MessagesPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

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
    if (!user?.id) return;

    const fetchConversations = async () => {
      const { data: asSender, error: senderError } = await supabase
        .from("messages")
        .select("*")
        .eq("sender_id", user.id)
        .order("created_at", { ascending: false });

      const { data: asReceiver, error: receiverError } = await supabase
        .from("messages")
        .select("*")
        .eq("receiver_id", user.id)
        .order("created_at", { ascending: false });

      if (senderError || receiverError) {
        console.error("Error fetching conversations:", senderError || receiverError);
        return;
      }

      const allMessages = [...(asSender || []), ...(asReceiver || [])].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      if (!allMessages.length) {
        setConversations([]);
        return;
      }

      const userIds = allMessages
        .map((message) => (message.sender_id === user.id ? message.receiver_id : message.sender_id))
        .filter(Boolean) as string[];
      const propertyIds = allMessages
        .map((message) => message.property_id)
        .filter(Boolean) as number[];

      const { data: profilesData } = await supabase
        .from("user_profiles")
        .select("id, full_name")
        .in("id", userIds);

      const { data: propertiesData } = await supabase
        .from("properties")
        .select("id, title")
        .in("id", propertyIds);

      const profilesMap = new Map((profilesData || []).map((profile: any) => [profile.id, profile]));
      const propertiesMap = new Map((propertiesData || []).map((property: any) => [property.id, property]));

      const conversationMap = new Map<string, Conversation>();

      allMessages.forEach((message) => {
        const otherUserId = message.sender_id === user.id ? message.receiver_id : message.sender_id;
        const conversationKey = `${message.property_id ?? "none"}:${otherUserId}`;
        const existing = conversationMap.get(conversationKey);

        const unreadCount = message.receiver_id === user.id && !message.read ? 1 : 0;

        const conversation: Conversation = {
          id: conversationKey,
          userId: otherUserId,
          userName: profilesMap.get(otherUserId)?.full_name || "User",
          propertyId: message.property_id ?? null,
          propertyTitle: propertiesMap.get(message.property_id)?.title || "Property",
          lastMessage: message.message || "",
          lastMessageAt: message.created_at,
          unreadCount: existing ? existing.unreadCount + unreadCount : unreadCount,
        };

        if (!existing || new Date(message.created_at).getTime() > new Date(existing.lastMessageAt).getTime()) {
          conversationMap.set(conversationKey, conversation);
        } else {
          conversationMap.set(conversationKey, {
            ...existing,
            unreadCount: existing.unreadCount + unreadCount,
          });
        }
      });

      const updatedConversations = Array.from(conversationMap.values()).sort(
        (a, b) => new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
      );

      setConversations(updatedConversations);
    };

    fetchConversations();

    const channel = supabase.channel(`messages-list:${user.id}`);
    channel.on(
      "postgres_changes",
      { event: "*", schema: "public", table: "messages" },
      () => {
        fetchConversations();
      }
    );
    channel.subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-ethiopia-green border-t-transparent" />
          <p className="text-gray-500">Loading messages...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">Messages</h1>
          <p className="mt-1 text-gray-500">Stay connected with hosts and guests</p>
        </div>
        <div className="rounded-full bg-green-50 px-4 py-2 text-sm font-medium text-ethiopia-green">
          {conversations.reduce((sum, conversation) => sum + conversation.unreadCount, 0)} unread
        </div>
      </div>

      <div className="space-y-3">
        {conversations.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-10 text-center shadow-sm">
            <MessageCircle className="mx-auto h-12 w-12 text-gray-300" />
            <p className="mt-4 text-lg font-semibold text-gray-900">No conversations yet</p>
            <p className="mt-2 text-gray-500">Start a conversation from a property or booking.</p>
          </div>
        ) : (
          conversations.map((conversation) => (
            <Link
              key={conversation.id}
              href={`/messages/${conversation.userId}${conversation.propertyId ? `?propertyId=${conversation.propertyId}` : ""}`}
              className="flex items-center justify-between rounded-3xl border border-gray-200 bg-white p-4 shadow-sm transition-all hover:border-ethiopia-green hover:shadow-md"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-ethiopia-green text-sm font-semibold text-white">
                  {conversation.userName.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate font-semibold text-gray-900">{conversation.userName}</h3>
                    <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-500">
                      {conversation.propertyTitle}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-gray-600">{conversation.lastMessage}</p>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <CalendarDays className="h-3.5 w-3.5" />
                  <span>{new Date(conversation.lastMessageAt).toLocaleDateString()}</span>
                </div>
                {conversation.unreadCount > 0 && (
                  <span className="rounded-full bg-ethiopia-green px-2.5 py-1 text-xs font-semibold text-white">
                    {conversation.unreadCount} unread
                  </span>
                )}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
