import axios from 'axios';

const api = axios.create({
    baseURL: 'https://genesis-backend-iidp.vercel.app/api',
    // baseURL: 'https://c23b-2401-4900-cae4-3d3f-14ab-593b-d656-c74f.ngrok-free.app/api',
    timeout: 60000,
    headers: {
        'ngrok-skip-browser-warning': 'true'
    }
});

export const productApi = {
    getAll: () => api.get('/products'),
    getById: (id) => api.get(`/products/${id}`),
    create: (data) => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (key === 'images') {
                data[key].forEach(image => formData.append('images', image));
            } else if (key === 'colors') {
                formData.append(key, JSON.stringify(data[key]));
            } else {
                formData.append(key, data[key]);
            }
        });
        return api.post('/products', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    update: (id, data) => {
        const formData = new FormData();
        Object.keys(data).forEach(key => {
            if (key === 'images') {
                data[key].forEach(image => {
                    if (typeof image === 'object') formData.append('images', image);
                    else formData.append('images', image); // URL string
                });
            } else if (key === 'colors') {
                formData.append(key, JSON.stringify(data[key]));
            } else {
                formData.append(key, data[key]);
            }
        });
        return api.put(`/products/${id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    },
    delete: (id) => api.delete(`/products/${id}`),
};

export const orderApi = {
    getAll: () => api.get('/orders'),
    getStats: () => api.get('/orders/stats'),
    getAnalytics: (range) => api.get(`/orders/analytics?range=${range}`),
    getById: (id) => api.get(`/orders/${id}`),
    create: (data) => api.post('/orders', data),
    update: (id, data) => api.put(`/orders/${id}`, data),
};

export const settingsApi = {
    get: (key) => api.get(`/settings/${key}`),
    update: (data) => api.post('/settings', data),
    uploadLogo: (file) => {
        const formData = new FormData();
        formData.append('logo', file);
        return api.post('/settings/upload-logo', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
};

export default api;
