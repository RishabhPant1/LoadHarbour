import axios from "axios";

const SESSION_KEY = "loadharbour_session_id";

let sessionId = localStorage.getItem(SESSION_KEY);

if (!sessionId) {

    sessionId = crypto.randomUUID();

    localStorage.setItem(SESSION_KEY, sessionId);

}

const api = axios.create({

    baseURL: import.meta.env.VITE_API_URL

});

api.interceptors.request.use((config) => {

    config.headers["X-Session-ID"] = sessionId;

    return config;

});

// --------------------
// Upload Files
// --------------------

export const uploadFiles = (formData) =>

    api.post("/upload/", formData);

// --------------------
// Database
// --------------------

export const getFiles = () =>

    api.get("/files/");

export const downloadFile = (filename) =>

    api.get(`/files/${filename}`, {

        responseType: "blob"

    });

export const deleteFile = (fileId) =>

    api.delete(`/files/${fileId}`);

export default api;