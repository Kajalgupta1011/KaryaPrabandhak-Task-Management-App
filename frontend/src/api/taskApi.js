
import api from './axios';

// Get all tasks with pagination and optional status filter
export const getTasks = async (params = {}) => {
    const response = await api.get('/api/tasks', { params });
    return response.data;
};

// Get a single task
export const getTaskById = async (taskId) => {
    const response = await api.get(`/api/tasks/${taskId}`);
    return response.data;
};

// Create a new task
export const createTask = async (taskData) => {
    const response = await api.post('/api/tasks', taskData);
    return response.data;
};

// Update an existing task
export const updateTask = async (taskId, taskData) => {
    const response = await api.put(`/api/tasks/${taskId}`, taskData);
    return response.data;
};

// Delete a task
export const deleteTask = async (taskId) => {
    const response = await api.delete(`/api/tasks/${taskId}`);
    return response.data;
};
