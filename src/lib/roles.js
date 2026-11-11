export const isStaff = (user) => user?.role === 'admin';
export const isFullAdmin = (user) => isStaff(user) && user.staff_type === 'admin';