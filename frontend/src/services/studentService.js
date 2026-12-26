
import { apiRequest } from "./api";

export function getAllStudents() {
  return apiRequest("/students");
}

export function getStudentById(id) {
  return apiRequest(`/students/${id}`);
}

export function searchStudents(keyword) {
  return apiRequest(
    `/students/search?keyword=${encodeURIComponent(keyword)}`
  );
}

// Create student
export function addStudent(student) {
  return apiRequest("/students", {
    method: "POST",
    body: JSON.stringify(student)
  });
}

export const createStudent = addStudent;

// Update student
export function updateStudent(id, student) {
  return apiRequest(`/students/${id}`, {
    method: "PUT",
    body: JSON.stringify(student)
  });
}

// Delete student
export function deleteStudent(id) {
  return apiRequest(`/students/${id}`, {
    method: "DELETE"
  });
}
