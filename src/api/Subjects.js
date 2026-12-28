import {api} from './client.js'
import toast from "react-hot-toast";

export async  function getSubjects() {
    try {
        const response = await api.get('/api/subjects')
        return response.data
    } catch (error) {
        toast.success(error.message || error.detail);
    }
}

export async function getSubject(id) {
    const response = await api.get('/api/subjects/' + id)
    return response.data
}


export async function createSubjects(data) {
    const response = await api.post('/api/subjects/', data)
    return response
}

export * from "./subjects.js";
