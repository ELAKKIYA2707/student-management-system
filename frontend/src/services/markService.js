
import { apiRequest } from "./api";

export function getAllMarks() {
  return apiRequest("/marks");
}

export function getMarkById(id) {
  return apiRequest(`/marks/${id}`);
}

export function getMarksByStudent(studentId) {
  return apiRequest(`/marks/student/${studentId}`);
}

export function getMarksByExam(examId) {
  return apiRequest(`/marks/exam/${examId}`);
}

export function addMark(mark) {
  return apiRequest("/marks", {
    method: "POST",
    body: JSON.stringify(mark)
  });
}

export const createMark = addMark;

export function updateMark(id, mark) {
  return apiRequest(`/marks/${id}`, {
    method: "PUT",
    body: JSON.stringify(mark)
  });
}

export function deleteMark(id) {
  return apiRequest(`/marks/${id}`, {
    method: "DELETE"
  });
}
