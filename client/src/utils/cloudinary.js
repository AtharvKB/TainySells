export const optimizeImage = (url, width = 600) => {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  const [prefix, rest] = url.split('/image/upload/');
  if (!rest) return url;
  // Avoid double-injecting transformations if already present
  if (/^(f_auto|q_auto|w_\d+|c_)/.test(rest)) {
    return url;
  }
  return `${prefix}/image/upload/f_auto,q_auto,w_${width},c_limit/${rest}`;
};
