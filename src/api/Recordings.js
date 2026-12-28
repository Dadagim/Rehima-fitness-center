import { api } from "./client.js";

export async function getRecordingSubjects() {
  const response = await api.get("/api/subjects/");
  return response.data;
}

export async function getSubjectTopics(subjectId) {
  const response = await api.get(`/api/subjects/${subjectId}/`);
  return response.data.topics;
}

export async function getVoiceRecordings() {
  const response = await api.get("/api/recordings/");
  return response.data;
}

export async function saveVoiceRecording({ file, source, subjectId, topicId }) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("source", source);
  formData.append("subject_id", subjectId);
  formData.append("topic_id", topicId);

  const response = await api.post("/api/recordings/", formData);
  return response.data;
}
