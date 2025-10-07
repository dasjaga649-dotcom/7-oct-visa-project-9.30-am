import axios from 'axios';
const API = axios.create({ baseURL: process.env.REACT_APP_API_BASE || 'http://localhost:4000/api' });

export const queryNLP = (text) => API.post('/nlp/parse', { text });
export const startApplication = (payload) => API.post('/application/start', payload);
export const saveDetail = (payload) => API.post('/application/save', payload);
export const getMissing = (appId) => API.get(`/application/${appId}/missing`);
export const submitApp = (appId) => API.post(`/application/${appId}/submit`);
export default API;
