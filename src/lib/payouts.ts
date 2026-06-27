import type { SupabaseClient } from "@supabase/supabase-js";

export const PLATFORM_FEE_RATE = 0.1;

export interface Payout {
  id: string;
  booking_id: string;
  property_id: string;
  host_id: string;
  booking_revenue: number;
  platform_fee: number;
  host_earnings: number;
  status: "pending" | "processing" | "completed" | "failed";
  payout_reference?: string | null;
  paid_at?: string | null;
  created_at: string;
  updated_at?: string;
  properties?: { title?: string; host_id?: string } | null;
}

export async function syncPayoutsFromBookings(
  supabase: SupabaseClient,
  hostId?: string
) {
  const { data: bookings, error: bookingsError } = await supabase
    .from("bookings")
    .select(`
      id,
      property_id,
      total_price,
      status,
      payment_status,
      created_at,
      properties ( id, title, host_id )
    `)
    .order("created_at", { ascending: false });

  if (bookingsError) throw bookingsError;

  const filteredBookings = (bookings || []).filter((booking: any) => {
    const propertyRecord = Array.isArray(booking.properties) ? booking.properties[0] : booking.properties;
    const propertyHostId = propertyRecord?.host_id;
    if (hostId) {
      return propertyHostId === hostId;
    }
    return Boolean(propertyHostId);
  });

  for (const booking of filteredBookings) {
    const bookingRevenue = Number(booking.total_price || 0);
    const platformFee = Number((bookingRevenue * PLATFORM_FEE_RATE).toFixed(2));
    const hostEarnings = Number((bookingRevenue - platformFee).toFixed(2));
    const payoutStatus = booking.payment_status === "paid" ? "completed" : "pending";

    const { data: existingPayouts } = await supabase
      .from("payouts")
      .select("id")
      .eq("booking_id", booking.id)
      .maybeSingle();

    const propertyRecord = Array.isArray(booking.properties) ? booking.properties[0] : booking.properties;

    if (existingPayouts) {
      const { error } = await supabase
        .from("payouts")
        .update({
          booking_revenue: bookingRevenue,
          platform_fee: platformFee,
          host_earnings: hostEarnings,
          status: payoutStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existingPayouts.id);

      if (error) throw error;
    } else {
      const { error } = await supabase.from("payouts").insert([
        {
          booking_id: booking.id,
          property_id: booking.property_id,
          host_id: propertyRecord?.host_id,
          booking_revenue: bookingRevenue,
          platform_fee: platformFee,
          host_earnings: hostEarnings,
          status: payoutStatus,
          payout_reference: booking.id,
        },
      ]);

      if (error) throw error;
    }
  }

  const { data: payouts, error: payoutsError } = await supabase
    .from("payouts")
    .select(`
      *,
      properties ( title )
    `)
    .order("created_at", { ascending: false });

  if (payoutsError) throw payoutsError;

  return payouts || [];
}

export async function updatePayoutStatus(
  supabase: SupabaseClient,
  payoutId: string,
  status: "pending" | "processing" | "completed" | "failed"
) {
  const { error } = await supabase
    .from("payouts")
    .update({
      status,
      paid_at: status === "completed" ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", payoutId);

  if (error) throw error;
}
