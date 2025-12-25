import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  // 🔍 DEBUG: Check both keys
  const token1 = localStorage.getItem('auth_token');
  const token2 = localStorage.getItem('token');
  
  console.log('Interceptor Debug:', { 
    foundAuthToken: !!token1, 
    foundToken: !!token2 
  });

  // Use whichever one was found
  const token = token1 || token2;

  if (token) {
    const cloned = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
    return next(cloned);
  }
  
  return next(req);
};