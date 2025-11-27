// /src/utils/roleUtils.js
// Utility functions for role-based access control

export function canCreateContent(userInfo) {
  if (!userInfo || !userInfo.role) {
    return false;
  }
  
  return userInfo.role === 'admin' || 
         userInfo.role === 'superadmin' || 
         userInfo.can_create === true;
}

export function canEditContent(userInfo) {
  if (!userInfo || !userInfo.role) {
    return false;
  }
  
  return userInfo.role === 'admin' || 
         userInfo.role === 'superadmin' || 
         userInfo.can_edit === true;
}

export function canDeleteContent(userInfo) {
  if (!userInfo || !userInfo.role) {
    return false;
  }
  
  return userInfo.role === 'admin' || 
         userInfo.role === 'superadmin' || 
         userInfo.can_delete === true;
}

export function isAdmin(userInfo) {
  if (!userInfo || !userInfo.role) {
    return false;
  }
  
  return userInfo.role === 'admin' || userInfo.role === 'superadmin';
}