import { useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useNotificationPreferences, useNotificationSound, useBrowserNotification } from "./useNotificationPreferences";

export interface AdminNotification {
  id: string;
  user_id: string;
  incident_id: string | null;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export function useNotifications() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["admin-notifications", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from("admin_notifications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);
      
      if (error) throw error;
      return data as AdminNotification[];
    },
    enabled: !!user?.id,
  });
}

export function useUnreadCount() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ["admin-notifications-unread-count", user?.id],
    queryFn: async () => {
      if (!user?.id) return 0;
      
      const { count, error } = await supabase
        .from("admin_notifications")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      
      if (error) throw error;
      return count || 0;
    },
    enabled: !!user?.id,
  });
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from("admin_notifications")
        .update({ is_read: true })
        .eq("id", notificationId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-notifications", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user?.id] });
    },
  });
}

export function useMarkAllAsRead() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async () => {
      if (!user?.id) return;
      
      const { error } = await supabase
        .from("admin_notifications")
        .update({ is_read: true })
        .eq("user_id", user.id)
        .eq("is_read", false);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-notifications", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user?.id] });
    },
  });
}

export function useDeleteNotification() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  
  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from("admin_notifications")
        .delete()
        .eq("id", notificationId);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-notifications", user?.id] });
      queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user?.id] });
    },
  });
}

export function useNotificationsRealtime() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { preferences } = useNotificationPreferences();
  const { playSound } = useNotificationSound();
  const { showNotification } = useBrowserNotification();
  
  // Use ref to avoid stale closures in the subscription callback
  const preferencesRef = useRef(preferences);
  preferencesRef.current = preferences;

  const handleNewNotification = useCallback((payload: { new: AdminNotification }) => {
    const notification = payload.new;
    
    // Play sound if enabled
    if (preferencesRef.current.soundEnabled) {
      playSound();
    }
    
    // Show browser notification if enabled
    if (preferencesRef.current.browserEnabled) {
      showNotification(notification.title, {
        body: notification.message,
        tag: `notification-${notification.id}`,
        data: { incidentId: notification.incident_id },
      });
    }
  }, [playSound, showNotification]);

  useEffect(() => {
    if (!user?.id) return;

    const channel = supabase
      .channel(`admin-notifications-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'admin_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          queryClient.invalidateQueries({ queryKey: ["admin-notifications", user.id] });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user.id] });
          
          // Trigger sound and browser notification
          handleNewNotification(payload as unknown as { new: AdminNotification });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'admin_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["admin-notifications", user.id] });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user.id] });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'admin_notifications',
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["admin-notifications", user.id] });
          queryClient.invalidateQueries({ queryKey: ["admin-notifications-unread-count", user.id] });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user?.id, queryClient, handleNewNotification]);
}
