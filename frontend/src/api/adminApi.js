import api from './axios';

export const getAdminUsers = async () => {
    const response = await api.get('/api/admin/users');
    return response.data;
};

export const getAllAdminTasks = async () => {
    const response = await api.get('/api/admin/tasks');
    return response.data;
};

export const getAdminAuditLogs = async () => {
    const response = await api.get('/api/admin/audit-logs');
    return response.data;
};

export const updateAdminTask = async (taskId, taskData) => {
    const response = await api.put(
        `/api/admin/tasks/${taskId}`,
        taskData
    );

    return response.data;
};