import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useActor } from '../hooks/useActor';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Role } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Truck, Loader2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ProfileSetup() {
  const { identity } = useInternetIdentity();
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: Role.customer,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Profile created successfully! Welcome to Oversear Consultech.');
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to save profile. Please try again.');
    },
  });

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    saveProfileMutation.mutate();
  };

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  if (!identity) return null;

  return (
    <Dialog open>
      <DialogContent className="max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-navy-700 rounded-lg flex items-center justify-center">
              <Truck className="w-5 h-5 text-gold-400" />
            </div>
            <div>
              <DialogTitle className="text-navy-800">Complete Your Profile</DialogTitle>
              <DialogDescription className="text-navy-500 text-sm">
                Welcome to Oversear Consultech! Please set up your profile to continue.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="profile-name" className="text-navy-700">
              Full Name *
            </Label>
            <Input
              id="profile-name"
              type="text"
              value={formData.name}
              onChange={handleChange('name')}
              placeholder="Enter your full name"
              className="mt-1 border-navy-300"
              autoComplete="name"
            />
            {errors.name && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.name}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="profile-email" className="text-navy-700">
              Email Address *
            </Label>
            <Input
              id="profile-email"
              type="email"
              value={formData.email}
              onChange={handleChange('email')}
              placeholder="Enter your email"
              className="mt-1 border-navy-300"
              autoComplete="email"
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.email}
              </p>
            )}
          </div>

          <div>
            <Label htmlFor="profile-phone" className="text-navy-700">
              Phone Number *
            </Label>
            <Input
              id="profile-phone"
              type="tel"
              value={formData.phone}
              onChange={handleChange('phone')}
              placeholder="Enter your phone number"
              className="mt-1 border-navy-300"
              autoComplete="tel"
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" /> {errors.phone}
              </p>
            )}
          </div>

          {saveProfileMutation.isError && (
            <p className="text-red-500 text-sm flex items-center gap-1 bg-red-50 border border-red-200 rounded p-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              {(saveProfileMutation.error as Error)?.message || 'Failed to save profile. Please try again.'}
            </p>
          )}

          <Button
            type="submit"
            disabled={saveProfileMutation.isPending}
            className="w-full bg-navy-700 hover:bg-navy-800 text-white font-semibold"
          >
            {saveProfileMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Saving Profile...
              </>
            ) : (
              'Complete Setup'
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
