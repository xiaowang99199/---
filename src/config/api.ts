// 环境配置
export const API_CONFIG = {
  // 开发环境
  development: {
    baseUrl: 'http://localhost:3000',
    apiUrl: 'http://localhost:3001/api'
  },
  
  // 生产环境（ngrok）
  production: {
    baseUrl: 'https://unmunicipalized-talitha-throaty.ngrok-free.dev',
    apiUrl: 'https://unmunicipalized-talitha-throaty.ngrok-free.dev/api'
  },
  
  // 自定义域名
  custom: {
    baseUrl: 'https://coin9base.com',
    apiUrl: 'https://coin9base.com/api'
  }
};

// 获取当前环境配置
export const getConfig = () => {
  const env = import.meta.env.MODE;
  
  if (env === 'production') {
    return API_CONFIG.production;
  }
  
  return API_CONFIG.development;
};

// 获取当前使用的域名
export const getCurrentDomain = () => {
  return window.location.origin;
};
