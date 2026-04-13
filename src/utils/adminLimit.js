import prisma from '../config/database.js';

export const validateAdminLimit = async (excludeUserId = null) => {
  const MAX_ADMINS = 2;
  
  const where = { role: 'ADMIN' };
  
  if (excludeUserId) {
    where.id = { not: excludeUserId };
  }
  
  const adminCount = await prisma.user.count({ where });
  
  if (adminCount >= MAX_ADMINS) {
    return {
      isValid: false,
      count: adminCount,
      message: `Maximum number of administrators (${MAX_ADMINS}) has been reached. Cannot create or assign more administrators.`
    };
  }
  
  return {
    isValid: true,
    count: adminCount
  };
};