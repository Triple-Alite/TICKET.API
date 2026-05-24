/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Simple client-side api proxy
export async function apiRequest(
  method: string,
  path: string,
  body?: any,
  token?: string
) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  const activeToken = token || localStorage.getItem('tickethub_token');
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const options: RequestInit = {
    method,
    headers,
  };

  if (body && ['POST', 'PUT', 'PATCH'].includes(method.toUpperCase())) {
    options.body = JSON.stringify(body);
  }

  const startTime = Date.now();
  try {
    const res = await fetch(path, options);
    const duration = Date.now() - startTime;
    const isJson = res.headers.get('content-type')?.includes('application/json');
    const data = isJson ? await res.json() : await res.text();

    const responseHeaders: Record<string, string> = {};
    res.headers.forEach((val, key) => {
      responseHeaders[key] = val;
    });

    return {
      status: res.status,
      statusText: res.statusText,
      success: res.ok,
      data,
      headers: responseHeaders,
      duration,
    };
  } catch (error: any) {
    return {
      status: 500,
      statusText: 'Fetch Error',
      success: false,
      data: { success: false, message: error.message || 'Failed to connect to backend service.' },
      headers: {},
      duration: Date.now() - startTime,
    };
  }
}
