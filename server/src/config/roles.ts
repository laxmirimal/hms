export const ROLES = {
    SUPERADMIN: 'SUPERADMIN',
    ADMIN: 'ADMIN',
    SUB_ADMIN_MANAGER: 'SUB_ADMIN_MANAGER',
    RECEPTIONIST: 'RECEPTIONIST',
    KITCHEN_STAFF: 'KITCHEN_STAFF',
    HOUSEKEEPING: 'HOUSEKEEPING',
    WAITER: 'WAITER'
} as const;

export type Role = typeof ROLES[keyof typeof ROLES];

export const VALID_ROLES = Object.values(ROLES);
