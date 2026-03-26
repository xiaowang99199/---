// 环境配置
export const API_CONFIG = {
  // 开发环境
  development: {
    baseUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:3001/api'
  },
  
  // 生产环境（同源代理）
  production: {
    baseUrl: '',
    apiUrl: '/api'
  },
  
  // 自定义域名（同源代理）
  custom: {
    baseUrl: '',
    apiUrl: '/api'
  }
};

// 获取当前环境配置
export const getConfig = () => {
  const env = import.meta.env.MODE;
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const customApiUrl = import.meta.env.VITE_API_URL;

  if (customApiUrl) {
    return {
      baseUrl: currentOrigin,
      apiUrl: customApiUrl,
    };
  }
  
  if (env === 'production') {
    return {
      ...API_CONFIG.production,
      baseUrl: currentOrigin,
    };
  }
  
  return API_CONFIG.development;
};

// 获取当前使用的域名
export const getCurrentDomain = () => {
  return window.location.origin;
};
