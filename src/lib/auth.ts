import { supabase } from "./supabase";
import { redirect } from "next/navigation";

export async function requireAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  
  if (!session) {
    redirect("/login");
  }
  
  return session;
}

export async function requireRole(requiredRole: "admin" | "host" | "guest") {
  const session = await requireAuth();
  
  const { data: userProfile } = await supabase
    .from("user_profiles")
    .select("role")
    .eq("id", session.user.id)
    .single();
  
  if (!userProfile) {
    redirect("/");
  }
  
  // Admin can access everything
  if (userProfile.role === "admin") {
    return userProfile;
  }
  
  // Host can access host and guest routes
  if (userProfile.role === "host" && (requiredRole === "host" || requiredRole === "guest")) {
    return userProfile;
  }
  
  // Guest can only access guest routes
  if (userProfile.role === "guest" && requiredRole === "guest") {
    return userProfile;
  }
  
  redirect("/");
}
