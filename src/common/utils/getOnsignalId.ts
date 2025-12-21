import { createHmac } from 'crypto';

export const getOnsignalId = (userId: string, secret: string) => {
  const hmac = createHmac('sha256', secret);

  return hmac.update(userId).digest('hex');
};
