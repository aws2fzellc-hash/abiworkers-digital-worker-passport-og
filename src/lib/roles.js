export const isStaff = (user) => user?.role === 'admin';
export const isFullAdmin = (user) => isStaff(user) && user.staff_type === 'admin';
export const isDemandAgency = (user) => !!user?.agency_id && user?.agency_portal_role === 'demand';
export const isAgencyPortal = (user) => !!user?.agency_id && !!user?.agency_portal_role;
