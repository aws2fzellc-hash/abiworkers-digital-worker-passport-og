// The welcome page shows once per sign-in: the flag is cleared whenever the sign-in screens open.
const KEY = 'aw_welcomed';
export const welcomeSeen = () => !!sessionStorage.getItem(KEY);
export const markWelcomeSeen = () => sessionStorage.setItem(KEY, '1');
export const resetWelcome = () => sessionStorage.removeItem(KEY);