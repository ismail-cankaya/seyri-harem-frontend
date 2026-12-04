import type { User } from '@/entities/user'

/**
 * Demo accounts for the mock adapter only (local draft). Passwords are test values for this
 * application and never reach a real backend.
 */
export const seedUsers: Array<User & { password: string }> = [
  {
    id: 'u-demo',
    fullName: 'Demo Misafir',
    email: 'demo@seyriharem.test',
    phone: '+905550000001',
    role: 'customer',
    password: 'Umre2027!',
  },
  {
    id: 'u-admin',
    fullName: 'Demo Yönetici',
    email: 'admin@seyriharem.test',
    phone: '+905550000002',
    role: 'admin',
    password: 'Yonetici2027!',
  },
  {
    id: 'u-staff',
    fullName: 'Demo Personel',
    email: 'personel@seyriharem.test',
    phone: '+905550000003',
    role: 'staff',
    password: 'Personel2027!',
  },
]
