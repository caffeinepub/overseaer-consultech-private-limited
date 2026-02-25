import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useActor } from '../hooks/useActor';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Role } from '../backend';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Truck, UserPlus, Shield, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Register() {
  const navigate = useNavigate();
  const { identity, login, loginStatus } = useInternetIdentity();
  const { actor } = useActor();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<'identity' | 'profile'>('identity');

  const isLoggingIn = loginStatus === 'logging-in';

  const saveProfileMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error('Actor not available');
      await actor.saveCallerUserProfile({
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        role: Role.customer,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      toast.success('Account created successfully! Welcome to Oversear Consultech.');
      navigate({ to: '/dashboard' });
    },
    onError: (error: Error) => {
      toast.error(error.message || 'Failed to create account. Please try again.');
    },
  });

  const handleChange = (field: keyof typeof formData) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'Invalid email format';
    if (!formData.phone.trim()) newErrors.phone = 'Phone number is required';
    if (!formData.password) newErrors.password = 'Password is required';
    else if (formData.password.length < 6)
      newErrors.password = 'Password must be at least 6 characters';
    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginWithIdentity = async () => {
    try {
      await login();
      setStep('profile');
    } catch (error) {
      toast.error('Authentication failed. Please try again.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    saveProfileMutation.mutate();
  };

  // If already authenticated, go to profile step
  if (identity && step === 'identity') {
    setStep('profile');
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gold-500 rounded-lg flex items-center justify-center">
              <Truck className="w-7 h-7 text-navy-900" />
            </div>
            <div className="text-left">
              <p className="text-gold-400 font-bold text-lg leading-tight">Oversear Consultech</p>
              <p className="text-navy-300 text-xs">Private Limited</p>
            </div>
          </div>
          <h1 className="text-white text-2xl font-bold">Create Your Account</h1>
          <p className="text-navy-300 text-sm mt-1">Join our truck insurance management portal</p>
        </div>

        <Card className="bg-white/10 backdrop-blur border-navy-700 text-white">
          <CardHeader className="pb-4">
            <CardTitle className="text-white flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-gold-400" />
              {step === 'identity' ? 'Step 1: Verify Identity' : 'Step 2: Complete Profile'}
            </CardTitle>
            <CardDescription className="text-navy-300">
              {step === 'identity'
                ? 'First, authenticate with Internet Identity to secure your account'
                : 'Fill in your details to complete registration'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === 'identity' ? (
              <div className="space-y-4">
                <div className="bg-navy-800/50 rounded-lg p-4 border border-navy-600">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-gold-400 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-white text-sm font-medium">Secure Authentication</p>
                      <p className="text-navy-300 text-xs mt-1">
                        We use Internet Identity for secure, passwordless authentication. Your
                        identity is cryptographically secured.
                      </p>
                    </div>
                  </div>
                </div>
                <Button
                  onClick={handleLoginWithIdentity}
                  disabled={isLoggingIn}
                  className="w-full bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
                >
                  {isLoggingIn ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Authenticating...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4 mr-2" /> Authenticate with Internet Identity
                    </>
                  )}
                </Button>
                <p className="text-center text-navy-300 text-sm">
                  Already have an account?{' '}
                  <button
                    onClick={() => navigate({ to: '/login' })}
                    className="text-gold-400 hover:text-gold-300 font-medium"
                  >
                    Sign In
                  </button>
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="reg-fullName" className="text-navy-200">
                    Full Name *
                  </Label>
                  <Input
                    id="reg-fullName"
                    type="text"
                    value={formData.fullName}
                    onChange={handleChange('fullName')}
                    placeholder="Enter your full name"
                    className="bg-navy-800/50 border-navy-600 text-white placeholder:text-navy-400 mt-1"
                    autoComplete="name"
                  />
                  {errors.fullName && (
                    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="reg-email" className="text-navy-200">
                    Email Address *
                  </Label>
                  <Input
                    id="reg-email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange('email')}
                    placeholder="Enter your email"
                    className="bg-navy-800/50 border-navy-600 text-white placeholder:text-navy-400 mt-1"
                    autoComplete="email"
                  />
                  {errors.email && (
                    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="reg-phone" className="text-navy-200">
                    Phone Number *
                  </Label>
                  <Input
                    id="reg-phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleChange('phone')}
                    placeholder="Enter your phone number"
                    className="bg-navy-800/50 border-navy-600 text-white placeholder:text-navy-400 mt-1"
                    autoComplete="tel"
                  />
                  {errors.phone && (
                    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="reg-password" className="text-navy-200">
                    Password *
                  </Label>
                  <Input
                    id="reg-password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange('password')}
                    placeholder="Create a password (min 6 characters)"
                    className="bg-navy-800/50 border-navy-600 text-white placeholder:text-navy-400 mt-1"
                    autoComplete="new-password"
                  />
                  {errors.password && (
                    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="reg-confirmPassword" className="text-navy-200">
                    Confirm Password *
                  </Label>
                  <Input
                    id="reg-confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleChange('confirmPassword')}
                    placeholder="Confirm your password"
                    className="bg-navy-800/50 border-navy-600 text-white placeholder:text-navy-400 mt-1"
                    autoComplete="new-password"
                  />
                  {errors.confirmPassword && (
                    <p className="text-red-400 text-xs mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> {errors.confirmPassword}
                    </p>
                  )}
                </div>

                {saveProfileMutation.isError && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      {(saveProfileMutation.error as Error)?.message ||
                        'Registration failed. Please try again.'}
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  type="submit"
                  disabled={saveProfileMutation.isPending}
                  className="w-full bg-gold-500 hover:bg-gold-600 text-navy-900 font-semibold"
                >
                  {saveProfileMutation.isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Creating Account...
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4 mr-2" /> Create Account
                    </>
                  )}
                </Button>

                <p className="text-center text-navy-300 text-sm">
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={() => navigate({ to: '/login' })}
                    className="text-gold-400 hover:text-gold-300 font-medium"
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
