
import { apiRequest } from "./api";

export function getAllAttendance() {
  return apiRequest("/attendance");
}

export function getAttendanceById(id) {
  return apiRequest(`/attendance/${id}`);
}

export function getAttendanceByDate(date) {
  return apiRequest(`/attendance/date/${date}`);
}

export function getAttendanceByStudent(studentId) {
  return apiRequest(`/attendance/student/${studentId}`);
}

export function markAttendance(attendance) {
  return apiRequest("/attendance", {
    method: "POST",
    body: JSON.stringify(attendance)
  });
}

export const addAttendance = markAttendance;
export const createAttendance = markAttendance;

export function updateAttendance(id, attendance) {
  return apiRequest(`/attendance/${id}`, {
    method: "PUT",
    body: JSON.stringify(attendance)
  });
}

export function deleteAttendance(id) {
  return apiRequest(`/attendance/${id}`, {
    method: "DELETE"
  });
}
