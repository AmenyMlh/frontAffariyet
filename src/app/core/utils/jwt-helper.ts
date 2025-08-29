export function decodeToken(token: string): any {
    if (!token) return null;
  
    try {
      const payloadBase64 = token.split('.')[1]; 
      const decodedPayload = atob(payloadBase64);
      return JSON.parse(decodedPayload); 
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }
  
  export function getUserRoleFromToken(): string {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.role || '';
  }
  
  export function getUserIdFromToken(): number {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.id || '';
  }

  export function getAgencyIdFromToken(): number {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.agencyId || '';
  }
  
  
  export function getUserEmailFromToken(): string {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.email || '';
  }

  export function getUserFirstNameFromToken(): string {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.firstName || '';
  }

  export function getUserApprovedFromToken(): string {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.approved || '';
  }
  export function getUserSubscriptionIdFromToken(): number {
    const token = localStorage.getItem("authToken");
    const decodedToken = token ? decodeToken(token) : null;
    return decodedToken?.subscriptionId || '';
  }

 export function isUserActiveFromToken(): boolean {
  const token = localStorage.getItem("authToken");
  const decodedToken = token ? decodeToken(token) : null;
  return decodedToken?.active === true;  
}
  