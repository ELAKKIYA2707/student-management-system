
import { apiRequest } from "./api";

export function getAllCourses() {
  return apiRequest("/courses");
}

export function getCourseById(id) {
  return apiRequest(`/courses/${id}`);
}

export function addCourse(course) {
  return apiRequest("/courses", {
    method: "POST",
    body: JSON.stringify(course)
  });
}

export const createCourse = addCourse;

export function updateCourse(id, course) {
  return apiRequest(`/courses/${id}`, {
    method: "PUT",
    body: JSON.stringify(course)
  });
}

export function deleteCourse(id) {
  return apiRequest(`/courses/${id}`, {
    method: "DELETE"
  });
}
