import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CSVUserImport } from "@/components/admin/users/CSVUserImport";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { 
  Loader2, UserPlus, Eye, EyeOff, RefreshCw, Copy, Check, 
  MoreHorizontal, Pencil, Trash2, Key, Mail, UserCheck, UserX 
} from "lucide-react";
import { format } from "date-fns";
import type { Database } from "@/integrations/supabase/types";
import { SOMALI_REGION_CONFIG } from "@/lib/incidentBadges";
import { useLocationOptions } from "@/lib/locationOptions";


type AppRole = Database["public"]["Enums"]["app_role"];

interface PollingStation {
  id: string;
  name: string;
  region: string | null;
  federal_state?: string | null;
}

interface UserWithRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
  created_by: string | null;
  profile: {
    email: string;
    full_name: string | null;
    current_city: string | null;
    is_active: boolean | null;
    polling_station: PollingStation | null;
  } | null;
}

export default function AdminUsers() {
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserWithRole | null>(null);
  const [selectedUserForPassword, setSelectedUserForPassword] = useState<UserWithRole | null>(null);
  const [selectedUserForDelete, setSelectedUserForDelete] = useState<UserWithRole | null>(null);
  const [editRole, setEditRole] = useState<AppRole>("viewer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedNewPassword, setCopiedNewPassword] = useState(false);
  const [role, setRole] = useState<AppRole>("viewer");
  const [currentCity, setCurrentCity] = useState("");
  const [pollingStationId, setPollingStationId] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");
  // Edit dialog state
  const [editFullName, setEditFullName] = useState("");
  const [editCurrentCity, setEditCurrentCity] = useState("");
  const [editPollingStationId, setEditPollingStationId] = useState<string>("__none__");
  const [editSelectedRegion, setEditSelectedRegion] = useState<string>("all");
  const [selectedFederalState, setSelectedFederalState] = useState<string>("all");
  const [editSelectedFederalState, setEditSelectedFederalState] = useState<string>("all");
  const [federalStateFilter, setFederalStateFilter] = useState<string>("all");
  const { toast } = useToast();
  const { session, isAdmin, userRole } = useAuth();
  const { language } = useLanguage();
  const queryClient = useQueryClient();

  const { federalStates, regions: regionOptions } = useLocationOptions();

  const getRegionLabel = (key: string) => {
    const cfg = federalStates.find((s) => s.key === key);
    if (cfg) return language === "so" ? cfg.label_so || cfg.label_en : cfg.label_en;
    // Fallback to legacy hardcoded config (shouldn't normally happen)
    const legacy = SOMALI_REGION_CONFIG[key];
    if (!legacy) return key;
    return language === "so" && legacy.label_so ? legacy.label_so : legacy.label;
  };

  const getRegionColor = (key: string) =>
    federalStates.find((s) => s.key === key)?.color ??
    SOMALI_REGION_CONFIG[key]?.color ??
    "bg-muted text-foreground";

  // Bilingual label for an individual Somali region (gobol).
  const getSomaliRegionLabel = (value: string) => {
    const v = value.trim().toLowerCase();
    const cfg = regionOptions.find((r) => r.value.toLowerCase() === v);
    if (!cfg) return value;
    return language === "so" ? cfg.label_so || cfg.label_en : cfg.label_en;
  };

  const isModerator = userRole === "moderator";
  const isModeratorOnly = isModerator && !isAdmin;
  const canAddUsers = isAdmin || isModerator;

  // Fetch the moderator's assigned federal state (derived from their polling station profile)
  const { data: moderatorFederalState } = useQuery({
    queryKey: ["my-federal-state", session?.user?.id],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("get_user_region", { _user_id: session!.user.id });
      if (error) throw error;
      return (data as string | null) ?? null;
    },
    enabled: !!session?.user?.id && isModeratorOnly,
  });

  // Lock the Add dialog's federal state to the moderator's own state when known
  useEffect(() => {
    if (isModeratorOnly && moderatorFederalState) {
      setSelectedFederalState((prev) =>
        prev === moderatorFederalState ? prev : moderatorFederalState
      );
      setEditSelectedFederalState((prev) =>
        prev === moderatorFederalState ? prev : moderatorFederalState
      );
    }
  }, [isModeratorOnly, moderatorFederalState]);


  // Fetch polling stations for dropdown
  const { data: pollingStations } = useQuery({
    queryKey: ["polling-stations-list"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("polling_stations")
        .select("id, name, region, federal_state")
        .eq("is_active", true)
        .order("name");
      if (error) throw error;
      return data as PollingStation[];
    },
  });

  // Fetch team members
  const { data: users, isLoading: usersLoading } = useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      const { data: roles, error: rolesError } = await supabase
        .from("user_roles")
        .select("id, user_id, role, created_at, created_by");

      if (rolesError) throw rolesError;

      // Fetch profiles for each user with polling station and is_active
      const userIds = roles.map((r) => r.user_id);
      const { data: profiles, error: profilesError } = await supabase
        .from("profiles")
        .select("id, email, full_name, current_city, is_active, polling_station:polling_stations(id, name, region, federal_state)")
        .in("id", userIds);

      if (profilesError) throw profilesError;

      const usersWithRoles: UserWithRole[] = roles.map((role) => ({
        ...role,
        profile: profiles?.find((p) => p.id === role.user_id) || null,
      }));

      return usersWithRoles;
    },
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: async ({ 
      email, 
      password, 
      fullName, 
      role,
      currentCity,
      pollingStationId,
    }: { 
      email: string; 
      password: string; 
      fullName: string; 
      role: AppRole;
      currentCity?: string;
      pollingStationId?: string;
    }) => {
      const { data, error } = await supabase.functions.invoke("create-admin-user", {
        body: { email, password, fullName, role, currentCity, pollingStationId },
      });

      if (error) {
        throw new Error(error.message || "Failed to create user");
      }
      
      if (data?.error) {
        throw new Error(data.error);
      }
      
      return data;
    },
    onSuccess: () => {
      toast({
        title: "User created",
        description: `${email} has been added as a ${role}`,
      });
      resetForm();
      setAddDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to create user",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update user role mutation
  const updateRoleMutation = useMutation({
    mutationFn: async ({ roleId, newRole }: { roleId: string; newRole: AppRole }) => {
      const { error } = await supabase
        .from("user_roles")
        .update({ role: newRole })
        .eq("id", roleId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast({
        title: "Role updated",
        description: `User role has been changed to ${editRole}`,
      });
      setEditDialogOpen(false);
      setEditingUser(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => {
      toast({
        title: "Failed to update role",
        variant: "destructive",
      });
    },
  });

  // Update full team member (profile + optional role) mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({
      userId,
      roleId,
      fullName,
      currentCity,
      pollingStationId,
      newRole,
      currentRole,
    }: {
      userId: string;
      roleId: string;
      fullName: string;
      currentCity: string | null;
      pollingStationId: string | null;
      newRole: AppRole;
      currentRole: AppRole;
    }) => {
      const { error: profileError } = await supabase
        .from("profiles")
        .update({
          full_name: fullName || null,
          current_city: currentCity,
          polling_station_id: pollingStationId,
        })
        .eq("id", userId);
      if (profileError) throw profileError;

      if (isAdmin && newRole !== currentRole) {
        const { error: roleError } = await supabase
          .from("user_roles")
          .update({ role: newRole })
          .eq("id", roleId);
        if (roleError) throw roleError;
      }
    },
    onSuccess: () => {
      toast({ title: "Team member updated" });
      setEditDialogOpen(false);
      setEditingUser(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update team member",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Delete user role mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (roleId: string) => {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("id", roleId);

      if (error) throw error;
    },
    onSuccess: () => {
      toast({ title: "User removed from team" });
      setDeleteDialogOpen(false);
      setSelectedUserForDelete(null);
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: () => {
      toast({
        title: "Failed to remove user",
        variant: "destructive",
      });
    },
  });

  // Change password mutation
  const changePasswordMutation = useMutation({
    mutationFn: async ({ userId, password }: { userId: string; password: string }) => {
      const { data, error } = await supabase.functions.invoke("manage-user", {
        body: { action: "change-password", userId, password },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      toast({ title: "Password updated successfully" });
      setPasswordDialogOpen(false);
      setSelectedUserForPassword(null);
      setNewPassword("");
      setShowNewPassword(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to change password",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Send reset link mutation
  const sendResetLinkMutation = useMutation({
    mutationFn: async (userId: string) => {
      const { data, error } = await supabase.functions.invoke("manage-user", {
        body: { action: "send-reset-link", userId },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: () => {
      toast({ title: "Password reset link sent" });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to send reset link",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Toggle active mutation
  const toggleActiveMutation = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      const { data, error } = await supabase.functions.invoke("manage-user", {
        body: { action: "toggle-active", userId, isActive },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      return data;
    },
    onSuccess: (_, { isActive }) => {
      toast({ title: isActive ? "User activated" : "User deactivated" });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to update user status",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPassword("");
    setShowPassword(false);
    setRole("viewer");
    setCurrentCity("");
    setPollingStationId("");
    setSelectedRegion("all");
    setSelectedFederalState(
      isModeratorOnly && moderatorFederalState ? moderatorFederalState : "all"
    );
  };

  // Stations filtered by federal state (for the Add dialog)
  const addStationsByFedState =
    selectedFederalState === "all"
      ? pollingStations ?? []
      : (pollingStations ?? []).filter((s) => s.federal_state === selectedFederalState);

  // Canonical region list — sourced ONLY from Site Settings → Locations.
  // Trim + de-duplicate case-insensitively; preserve sort_order from the hook.
  const canonicalRegions = (() => {
    const seen = new Map<string, string>();
    regionOptions.forEach((r) => {
      const trimmed = (r.value ?? "").trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) seen.set(key, trimmed);
    });
    return Array.from(seen.values());
  })();

  const regions = canonicalRegions;

  // Scope region options to the (possibly locked) federal state, mirroring polling-station scope.
  const addRegionOptions = useMemo(() => {
    const set = new Set<string>();
    addStationsByFedState.forEach((s) => {
      if (s.region) set.add(s.region);
    });
    return Array.from(set).sort((a, b) =>
      getSomaliRegionLabel(a).localeCompare(getSomaliRegionLabel(b)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [addStationsByFedState]);

  const filteredAddStations =
    selectedRegion === "all"
      ? addStationsByFedState
      : addStationsByFedState.filter((s) => s.region === selectedRegion);

  // Stations filtered by federal state (for the Edit dialog)
  const editStationsByFedState =
    editSelectedFederalState === "all"
      ? pollingStations ?? []
      : (pollingStations ?? []).filter((s) => s.federal_state === editSelectedFederalState);

  const editRegions = canonicalRegions;

  const editRegionOptions = useMemo(() => {
    const set = new Set<string>();
    editStationsByFedState.forEach((s) => {
      if (s.region) set.add(s.region);
    });
    return Array.from(set).sort((a, b) =>
      getSomaliRegionLabel(a).localeCompare(getSomaliRegionLabel(b)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editStationsByFedState]);

  // Reset region selections when they fall out of the scoped options
  // (e.g. after the federal state is locked to the moderator's own state).
  useEffect(() => {
    if (selectedRegion !== "all" && !addRegionOptions.includes(selectedRegion)) {
      setSelectedRegion("all");
      setPollingStationId("");
    }
  }, [addRegionOptions, selectedRegion]);

  useEffect(() => {
    if (editSelectedRegion !== "all" && !editRegionOptions.includes(editSelectedRegion)) {
      setEditSelectedRegion("all");
      setEditPollingStationId("__none__");
    }
  }, [editRegionOptions, editSelectedRegion]);

  const filteredEditStations =
    editSelectedRegion === "all"
      ? editStationsByFedState
      : editStationsByFedState.filter((s) => s.region === editSelectedRegion);

  const generatePassword = () => {
    const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lowercase = "abcdefghjkmnpqrstuvwxyz";
    const numbers = "23456789";
    const special = "!@#$%&*";
    
    let password = "";
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += numbers.charAt(Math.floor(Math.random() * numbers.length));
    password += special.charAt(Math.floor(Math.random() * special.length));
    
    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 4; i < 12; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    setPassword(password);
    setShowPassword(true);
    setCopied(false);
  };

  const generateNewPassword = () => {
    const uppercase = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lowercase = "abcdefghjkmnpqrstuvwxyz";
    const numbers = "23456789";
    const special = "!@#$%&*";
    
    let password = "";
    password += uppercase.charAt(Math.floor(Math.random() * uppercase.length));
    password += lowercase.charAt(Math.floor(Math.random() * lowercase.length));
    password += numbers.charAt(Math.floor(Math.random() * numbers.length));
    password += special.charAt(Math.floor(Math.random() * special.length));
    
    const allChars = uppercase + lowercase + numbers + special;
    for (let i = 4; i < 12; i++) {
      password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    password = password.split('').sort(() => Math.random() - 0.5).join('');
    
    setNewPassword(password);
    setShowNewPassword(true);
    setCopiedNewPassword(false);
  };

  const copyPassword = async () => {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyNewPassword = async () => {
    if (!newPassword) return;
    await navigator.clipboard.writeText(newPassword);
    setCopiedNewPassword(true);
    setTimeout(() => setCopiedNewPassword(false), 2000);
  };

  const handleCreateUser = () => {
    if (!fullName.trim()) {
      toast({
        title: "Full name required",
        description: "Please enter the user's full name",
        variant: "destructive",
      });
      return;
    }
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }
    if (!password || password.length < 6) {
      toast({
        title: "Password required",
        description: "Password must be at least 6 characters",
        variant: "destructive",
      });
      return;
    }
    createUserMutation.mutate({ 
      email: email.trim(), 
      password, 
      fullName: fullName.trim(), 
      role,
      currentCity: currentCity.trim() || undefined,
      pollingStationId: pollingStationId || undefined,
    });
  };

  const handleEditRole = (user: UserWithRole) => {
    setEditingUser(user);
    setEditRole(user.role);
    setEditFullName(user.profile?.full_name ?? "");
    setEditCurrentCity(user.profile?.current_city ?? "");
    setEditPollingStationId(user.profile?.polling_station?.id ?? "__none__");
    setEditSelectedRegion(user.profile?.polling_station?.region ?? "all");
    setEditSelectedFederalState(user.profile?.polling_station?.federal_state ?? "all");
    setEditDialogOpen(true);
  };

  const handleUpdateRole = () => {
    if (!editingUser) return;
    updateUserMutation.mutate({
      userId: editingUser.user_id,
      roleId: editingUser.id,
      fullName: editFullName.trim(),
      currentCity: editCurrentCity.trim() || null,
      pollingStationId: editPollingStationId === "__none__" ? null : editPollingStationId,
      newRole: editRole,
      currentRole: editingUser.role,
    });
  };

  const handleOpenPasswordDialog = (user: UserWithRole) => {
    setSelectedUserForPassword(user);
    setNewPassword("");
    setShowNewPassword(false);
    setCopiedNewPassword(false);
    setPasswordDialogOpen(true);
  };

  const handleChangePassword = () => {
    if (!selectedUserForPassword || !newPassword) return;
    changePasswordMutation.mutate({ 
      userId: selectedUserForPassword.user_id, 
      password: newPassword 
    });
  };

  const handleSendResetLink = (user: UserWithRole) => {
    sendResetLinkMutation.mutate(user.user_id);
  };

  const handleToggleActive = (user: UserWithRole) => {
    const currentStatus = user.profile?.is_active !== false;
    toggleActiveMutation.mutate({ 
      userId: user.user_id, 
      isActive: !currentStatus 
    });
  };

  const handleDeleteUser = (user: UserWithRole) => {
    setSelectedUserForDelete(user);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteUser = () => {
    if (!selectedUserForDelete) return;
    deleteUserMutation.mutate(selectedUserForDelete.id);
  };

  const getRoleBadgeVariant = (role: AppRole) => {
    switch (role) {
      case "admin":
        return "default";
      case "supervision":
        return "secondary";
      case "moderator":
        return "secondary";
      default:
        return "outline";
    }
  };

  const getStatusBadge = (isActive: boolean | null | undefined) => {
    const active = isActive !== false;
    return active ? (
      <Badge variant="outline" className="bg-green-500/10 text-green-600 border-green-200">
        Active
      </Badge>
    ) : (
      <Badge variant="outline" className="bg-red-500/10 text-red-600 border-red-200">
        Deactivated
      </Badge>
    );
  };

  // Available roles for the add user dialog based on caller role
  const availableRoles: AppRole[] = isAdmin 
    ? ["viewer", "supervision", "moderator", "admin"] 
    : ["viewer"];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Team Management</h1>
            <p className="text-muted-foreground">
              Manage team members and their roles
            </p>
          </div>
          {canAddUsers && (
            <div className="flex items-center gap-2">
              {isAdmin && <CSVUserImport />}
              <Dialog open={addDialogOpen} onOpenChange={(open) => {
                setAddDialogOpen(open);
                if (!open) resetForm();
              }}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Team Member
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Team Member</DialogTitle>
                  <DialogDescription>
                    {isModerator && !isAdmin 
                      ? "As a moderator, you can only add viewers to the team"
                      : "Create a new user account with admin access"
                    }
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="colleague@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Minimum 8 characters"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="pr-10"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4 text-muted-foreground" />
                          ) : (
                            <Eye className="h-4 w-4 text-muted-foreground" />
                          )}
                        </Button>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={generatePassword}
                        title="Generate secure password"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={copyPassword}
                        disabled={!password}
                        title="Copy password"
                      >
                        {copied ? (
                          <Check className="h-4 w-4 text-green-500" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Must include uppercase, lowercase, and numbers
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select
                      value={role}
                      onValueChange={(v) => setRole(v as AppRole)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {availableRoles.map((r) => (
                          <SelectItem key={r} value={r}>
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      {isModerator && !isAdmin 
                        ? "As a moderator, you can only add viewers"
                        : "Viewers can view incidents. Supervision can oversee operations. Moderators can update incidents. Admins have full access."
                      }
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="federalState">Federal State</Label>
                    <Select
                      value={selectedFederalState}
                      onValueChange={(v) => {
                        setSelectedFederalState(v);
                        setSelectedRegion("all");
                        setPollingStationId("");
                      }}
                      disabled={isModeratorOnly && !!moderatorFederalState}
                    >
                      <SelectTrigger id="federalState">
                        <SelectValue placeholder="All federal states" />
                      </SelectTrigger>
                      <SelectContent>
                        {!(isModeratorOnly && moderatorFederalState) && (
                          <SelectItem value="all">All federal states</SelectItem>
                        )}
                        {federalStates
                          .filter((fs) =>
                            isModeratorOnly && moderatorFederalState
                              ? fs.key === moderatorFederalState
                              : true
                          )
                          .map((fs) => (
                            <SelectItem key={fs.key} value={fs.key}>{getRegionLabel(fs.key)}</SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    {isModeratorOnly && moderatorFederalState && (
                      <p className="text-xs text-muted-foreground">
                        Locked to your assigned federal state.
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Select
                      value={selectedRegion}
                      onValueChange={(v) => {
                        setSelectedRegion(v);
                        setPollingStationId("");
                      }}
                    >
                      <SelectTrigger id="region">
                        <SelectValue placeholder="All regions" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All regions</SelectItem>
                        {addRegionOptions.map((r) => (
                          <SelectItem key={r} value={r}>{getSomaliRegionLabel(r)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {isModeratorOnly && moderatorFederalState && (
                      <p className="text-xs text-muted-foreground">
                        Showing regions in your assigned federal state.
                      </p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currentCity">Current City</Label>
                    <Input
                      id="currentCity"
                      type="text"
                      placeholder="e.g. Mogadishu"
                      value={currentCity}
                      onChange={(e) => setCurrentCity(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="pollingStation">Poll Station</Label>
                    <Select
                      value={pollingStationId}
                      onValueChange={setPollingStationId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a polling station" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredAddStations.map((station) => (
                          <SelectItem key={station.id} value={station.id}>
                            {station.name} {station.region && `(${station.region})`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setAddDialogOpen(false);
                      resetForm();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={handleCreateUser}
                    disabled={createUserMutation.isPending}
                  >
                    {createUserMutation.isPending && (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    Create User
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            </div>
          )}
        </div>

        {/* Edit Role Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={(open) => {
          setEditDialogOpen(open);
          if (!open) setEditingUser(null);
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Team Member</DialogTitle>
              <DialogDescription>
                Update details for {editingUser?.profile?.full_name || editingUser?.profile?.email}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="editFullName">Full Name</Label>
                <Input
                  id="editFullName"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editRole">Role</Label>
                <Select
                  value={editRole}
                  onValueChange={(v) => setEditRole(v as AppRole)}
                  disabled={!isAdmin}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="viewer">Viewer</SelectItem>
                    <SelectItem value="supervision">Supervision</SelectItem>
                    <SelectItem value="moderator">Moderator</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
                {!isAdmin && (
                  <p className="text-xs text-muted-foreground">Only admins can change roles.</p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="editFederalState">Federal State</Label>
                <Select
                  value={editSelectedFederalState}
                  onValueChange={(v) => {
                    setEditSelectedFederalState(v);
                    setEditSelectedRegion("all");
                    setEditPollingStationId("__none__");
                  }}
                  disabled={isModeratorOnly && !!moderatorFederalState}
                >
                  <SelectTrigger id="editFederalState">
                    <SelectValue placeholder="All federal states" />
                  </SelectTrigger>
                  <SelectContent>
                    {!(isModeratorOnly && moderatorFederalState) && (
                      <SelectItem value="all">All federal states</SelectItem>
                    )}
                    {federalStates
                      .filter((fs) =>
                        isModeratorOnly && moderatorFederalState
                          ? fs.key === moderatorFederalState
                          : true
                      )
                      .map((fs) => (
                        <SelectItem key={fs.key} value={fs.key}>{getRegionLabel(fs.key)}</SelectItem>
                      ))}
                  </SelectContent>
                </Select>
                {isModeratorOnly && moderatorFederalState && (
                  <p className="text-xs text-muted-foreground">
                    Locked to your assigned federal state.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="editRegion">Region</Label>
                <Select
                  value={editSelectedRegion}
                  onValueChange={(v) => {
                    setEditSelectedRegion(v);
                    setEditPollingStationId("__none__");
                  }}
                >
                  <SelectTrigger id="editRegion">
                    <SelectValue placeholder="All regions" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All regions</SelectItem>
                    {editRegionOptions.map((r) => (
                      <SelectItem key={r} value={r}>{getSomaliRegionLabel(r)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isModeratorOnly && moderatorFederalState && (
                  <p className="text-xs text-muted-foreground">
                    Showing regions in your assigned federal state.
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="editCurrentCity">Current City</Label>
                <Input
                  id="editCurrentCity"
                  value={editCurrentCity}
                  onChange={(e) => setEditCurrentCity(e.target.value)}
                  placeholder="e.g. Mogadishu"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="editPollingStation">Poll Station</Label>
                <Select
                  value={editPollingStationId}
                  onValueChange={setEditPollingStationId}
                >
                  <SelectTrigger id="editPollingStation">
                    <SelectValue placeholder="Select a polling station" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">Unassigned</SelectItem>
                    {filteredEditStations.map((station) => (
                      <SelectItem key={station.id} value={station.id}>
                        {station.name} {station.region && `(${station.region})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  The user's effective region is derived from their assigned polling station.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setEditDialogOpen(false);
                  setEditingUser(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleUpdateRole}
                disabled={updateUserMutation.isPending}
              >
                {updateUserMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Change Password Dialog */}
        <Dialog open={passwordDialogOpen} onOpenChange={(open) => {
          setPasswordDialogOpen(open);
          if (!open) {
            setSelectedUserForPassword(null);
            setNewPassword("");
            setShowNewPassword(false);
          }
        }}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Change Password</DialogTitle>
              <DialogDescription>
                Set a new password for {selectedUserForPassword?.profile?.full_name || selectedUserForPassword?.profile?.email}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">New Password</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      placeholder="Minimum 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="pr-10"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <Eye className="h-4 w-4 text-muted-foreground" />
                      )}
                    </Button>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={generateNewPassword}
                    title="Generate secure password"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    onClick={copyNewPassword}
                    disabled={!newPassword}
                    title="Copy password"
                  >
                    {copiedNewPassword ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">
                  Must include uppercase, lowercase, and numbers
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setPasswordDialogOpen(false);
                  setSelectedUserForPassword(null);
                  setNewPassword("");
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleChangePassword}
                disabled={changePasswordMutation.isPending || !newPassword}
              >
                {changePasswordMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Update Password
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to remove {selectedUserForDelete?.profile?.full_name || selectedUserForDelete?.profile?.email} from the team? This will revoke their access.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setSelectedUserForDelete(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={confirmDeleteUser}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                {deleteUserMutation.isPending && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                Remove
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Current Team Members */}
        <div className="rounded-lg border bg-card">
          <div className="p-4 border-b flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <h2 className="font-semibold">Team Members</h2>
            <div className="flex items-center gap-2">
              <Label htmlFor="fed-state-filter" className="text-sm text-muted-foreground whitespace-nowrap">
                Federal State:
              </Label>
              <Select value={federalStateFilter} onValueChange={setFederalStateFilter}>
                <SelectTrigger id="fed-state-filter" className="w-[200px]">
                  <SelectValue placeholder="All federal states" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All federal states</SelectItem>
                  <SelectItem value="__none__">Unassigned</SelectItem>
                  {federalStates.map((fs) => (
                    <SelectItem key={fs.key} value={fs.key}>{getRegionLabel(fs.key)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {usersLoading ? (
            <div className="flex justify-center p-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Station</TableHead>
                  <TableHead>Federal State</TableHead>
                  <TableHead>Joined</TableHead>
                  {(isAdmin || isModerator) && <TableHead className="w-[80px]">Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {(users ?? [])
                  .filter((u) => {
                    if (federalStateFilter === "all") return true;
                    const fs = u.profile?.polling_station?.federal_state ?? null;
                    if (federalStateFilter === "__none__") return !fs;
                    return fs === federalStateFilter;
                  })
                  .map((user) => {
                  const isCurrentUser = user.user_id === session?.user?.id;
                  const isActive = user.profile?.is_active !== false;
                  const canManageUser = isAdmin || (isModerator && user.created_by === session?.user?.id);
                  
                  return (
                    <TableRow key={user.id} className={!isActive ? "opacity-60" : undefined}>
                      <TableCell className="font-medium">
                        {user.profile?.full_name || "—"}
                      </TableCell>
                      <TableCell>{user.profile?.email || "—"}</TableCell>
                      <TableCell>
                        <Badge variant={getRoleBadgeVariant(user.role)}>
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(user.profile?.is_active)}
                      </TableCell>
                      <TableCell>{user.profile?.current_city || "—"}</TableCell>
                      <TableCell>{user.profile?.polling_station?.name || "—"}</TableCell>
                      <TableCell>
                        {(() => {
                          const fs = user.profile?.polling_station?.federal_state;
                          if (!fs) return <span className="text-muted-foreground">—</span>;
                          return (
                            <Badge variant="outline" className={getRegionColor(fs)}>
                              {getRegionLabel(fs)}
                            </Badge>
                          );
                        })()}
                      </TableCell>
                      <TableCell>
                        {format(new Date(user.created_at), "MMM d, yyyy")}
                      </TableCell>
                      {(isAdmin || isModerator) && (
                        <TableCell>
                          {!isCurrentUser && canManageUser && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                {isAdmin && (
                                  <DropdownMenuItem onClick={() => handleEditRole(user)}>
                                    <Pencil className="h-4 w-4 mr-2" />
                                    Edit Member
                                  </DropdownMenuItem>
                                )}
                                <DropdownMenuItem onClick={() => handleOpenPasswordDialog(user)}>
                                  <Key className="h-4 w-4 mr-2" />
                                  Change Password
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => handleSendResetLink(user)}
                                  disabled={sendResetLinkMutation.isPending}
                                >
                                  <Mail className="h-4 w-4 mr-2" />
                                  Send Reset Link
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleToggleActive(user)}
                                  disabled={toggleActiveMutation.isPending}
                                >
                                  {isActive ? (
                                    <>
                                      <UserX className="h-4 w-4 mr-2" />
                                      Deactivate
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-4 w-4 mr-2" />
                                      Activate
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem 
                                  onClick={() => handleDeleteUser(user)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Remove from Team
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </TableCell>
                      )}
                    </TableRow>
                  );
                })}
                {(() => {
                  const filtered = (users ?? []).filter((u) => {
                    if (federalStateFilter === "all") return true;
                    const fs = u.profile?.polling_station?.federal_state ?? null;
                    if (federalStateFilter === "__none__") return !fs;
                    return fs === federalStateFilter;
                  });
                  if (filtered.length) return null;
                  return (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                        {users?.length ? "No team members match this filter" : "No team members found"}
                      </TableCell>
                    </TableRow>
                  );
                })()}
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
