import { Settings as SettingsIcon } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAuth } from "@/contexts/AuthContext";
import { ProfileForm } from "@/components/admin/settings/ProfileForm";
import { PasswordChange } from "@/components/admin/settings/PasswordChange";
import { TwoFactorAuth } from "@/components/admin/settings/TwoFactorAuth";
import { NotificationSettings } from "@/components/admin/settings/NotificationSettings";

export default function Settings() {
  const { user } = useAuth();

  return (
    <AdminLayout>
      <div className="p-6 lg:p-8 max-w-2xl">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <SettingsIcon className="h-6 w-6" />
            Profile Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your account settings and profile information.
          </p>
        </div>

        <div className="space-y-6">
          <ProfileForm userId={user?.id} userEmail={user?.email} />
          <NotificationSettings />
          <PasswordChange userEmail={user?.email} />
          <TwoFactorAuth />
        </div>
      </div>
    </AdminLayout>
  );
}
