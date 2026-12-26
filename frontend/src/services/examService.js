
import { apiRequest } from "./api";

export function getAllExams() {
  return apiRequest("/exams");
}

export function getExamById(id) {
  return apiRequest(`/exams/${id}`);
}

export function addExam(exam) {
  return apiRequest("/exams", {
    method: "POST",
    body: JSON.stringify(exam)
  });
}

export const createExam = addExam;

export function updateExam(id, exam) {
  return apiRequest(`/exams/${id}`, {
    method: "PUT",
    body: JSON.stringify(exam)
  });
}

export function deleteExam(id) {
  return apiRequest(`/exams/${id}`, {
    method: "DELETE"
  });
}
