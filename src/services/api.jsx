const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

const handleApiResponse = async (response) => {
  if (!response.ok) {
    let errorMessage = 'An error occurred';
    let errorDetails = null;

    try {
      const errorData = await response.json();
      errorMessage = errorData.message || errorMessage;
      errorDetails = errorData.details || null;
    } catch (e) {
      // If parsing JSON fails, use status text
      errorMessage = response.statusText || errorMessage;
    }

    // Specific error messages based on status codes
    switch (response.status) {
      case 400:
        errorMessage = errorMessage || 'Invalid request. Please check your input.';
        break;
      case 401:
        errorMessage = 'Unauthorized. Please log in again.';
        break;
      case 403:
        errorMessage = 'You do not have permission to perform this action.';
        break;
      case 404:
        errorMessage = 'The requested resource was not found.';
        break;
      case 500:
        errorMessage = 'Internal server error. Please try again later.';
        break;
      case 503:
        errorMessage = 'Service temporarily unavailable. Please try again later.';
        break;
      default:
        if (response.status >= 500) {
          errorMessage = 'Server error. Please try again later.';
        }
    }

    throw new ApiError(errorMessage, response.status, errorDetails);
  }

  try {
    return await response.json();
  } catch (error) {
    if (response.status === 204) {
      return null; // No content
    }
    throw new ApiError('Invalid response format', response.status);
  }
};

export const useApiError = () => {
  const handleApiError = (error) => {
    if (error instanceof ApiError) {
      return {
        message: error.message,
        isRecoverable: error.status < 500,
        retry: error.status >= 500,
        details: error.details,
        status: error.status
      };
    }
    return {
      message: 'A network error occurred. Please check your connection.',
      isRecoverable: false,
      retry: true,
      details: error.message,
      status: 0
    };
  };

  return { handleApiError };
};

const defaultHeaders = {
  'Content-Type': 'application/json',
};

export const api = {
  async get(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        method: 'GET',
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });
      return handleApiResponse(response);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('Network error. Please check your connection.', 0);
    }
  },

  async post(endpoint, data, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        method: 'POST',
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
        body: JSON.stringify(data),
      });
      return handleApiResponse(response);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('Network error. Please check your connection.', 0);
    }
  },

  async put(endpoint, data, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        method: 'PUT',
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
        body: JSON.stringify(data),
      });
      return handleApiResponse(response);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('Network error. Please check your connection.', 0);
    }
  },

  async delete(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        method: 'DELETE',
        headers: {
          ...defaultHeaders,
          ...options.headers,
        },
      });
      return handleApiResponse(response);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError('Network error. Please check your connection.', 0);
    }
  },
};