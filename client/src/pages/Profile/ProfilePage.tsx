import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useQuery, useMutation } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Ticket, DollarSign, Save, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../lib/api';
import { useAppSelector, useAppDispatch } from '../../hooks/useRedux';
import { setUser } from '../../store/authSlice';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(6),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type ProfileForm = z.infer<typeof profileSchema>;
type PasswordForm = z.infer<typeof passwordSchema>;

export default function ProfilePage() {
  const { user } = useAppSelector((s) => s.auth);
  const dispatch = useAppDispatch();

  const { data: stats } = useQuery({
    queryKey: ['userStats'],
    queryFn: async () => {
      const { data } = await api.get('/users/stats');
      return data;
    },
  });

  const profileForm = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name || '' },
  });

  const passwordForm = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
  });

  const updateProfile = useMutation({
    mutationFn: async (data: ProfileForm) => {
      const { data: res } = await api.put('/users/profile', data);
      return res;
    },
    onSuccess: (data) => {
      dispatch(setUser(data));
      toast.success('Profile updated');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Update failed'),
  });

  const changePassword = useMutation({
    mutationFn: async (data: PasswordForm) => {
      await api.put('/users/password', {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
    },
    onSuccess: () => {
      passwordForm.reset();
      toast.success('Password changed successfully');
    },
    onError: (err: any) => toast.error(err.response?.data?.message || 'Failed to change password'),
  });

  return (
    <div className="page-container min-h-screen">
      <h1 className="section-title flex items-center gap-3 mb-2">
        <User className="w-8 h-8 text-indigo-400" />
        My Profile
      </h1>
      <p className="section-subtitle">Manage your account settings</p>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: Ticket, color: 'text-indigo-400' },
          { label: 'Active', value: stats?.activeBookings || 0, icon: Shield, color: 'text-emerald-400' },
          { label: 'Cancelled', value: stats?.cancelledBookings || 0, icon: Ticket, color: 'text-red-400' },
          { label: 'Total Spent', value: `$${stats?.totalSpent || 0}`, icon: DollarSign, color: 'text-amber-400' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-5"
          >
            <stat.icon className={`w-5 h-5 ${stat.color} mb-2`} />
            <p className="text-2xl font-bold text-white">{stat.value}</p>
            <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Info */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <User className="w-5 h-5 text-indigo-400" /> Profile Info
          </h2>
          <form onSubmit={profileForm.handleSubmit((d) => updateProfile.mutate(d))} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Full Name</label>
              <input {...profileForm.register('name')} className="input-field" />
              {profileForm.formState.errors.name && (
                <p className="text-red-400 text-xs mt-1">{profileForm.formState.errors.name.message}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input-field !pl-10 opacity-50 cursor-not-allowed"
                />
              </div>
              <p className="text-xs text-gray-600 mt-1">Email cannot be changed</p>
            </div>
            <button
              type="submit"
              disabled={updateProfile.isPending}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {updateProfile.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5 text-indigo-400" /> Change Password
          </h2>
          <form onSubmit={passwordForm.handleSubmit((d) => changePassword.mutate(d))} className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Current Password</label>
              <input {...passwordForm.register('currentPassword')} type="password" className="input-field" placeholder="••••••••" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">New Password</label>
              <input {...passwordForm.register('newPassword')} type="password" className="input-field" placeholder="••••••••" />
              {passwordForm.formState.errors.newPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordForm.formState.errors.newPassword.message}</p>
              )}
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Confirm New Password</label>
              <input {...passwordForm.register('confirmPassword')} type="password" className="input-field" placeholder="••••••••" />
              {passwordForm.formState.errors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{passwordForm.formState.errors.confirmPassword.message}</p>
              )}
            </div>
            <button
              type="submit"
              disabled={changePassword.isPending}
              className="btn-primary flex items-center gap-2"
            >
              <Lock className="w-4 h-4" />
              {changePassword.isPending ? 'Changing...' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
