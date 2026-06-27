import { supabase } from "./supabase";

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: "booking_created" | "booking_confirmed" | "booking_cancelled" | "payment_success" | "payment_failed" | "review_received" | "verification_approved" | "verification_rejected" | "message"
) {
  try {
    const { error } = await supabase
      .from("notifications")
      .insert([{
        user_id: userId,
        title,
        message,
        type,
        read: false,
      }]);

    if (error) {
      console.error("Error creating notification:", error);
      return false;
    }

    return true;
  } catch (error) {
    console.error("Error in createNotification:", error);
    return false;
  }
}
