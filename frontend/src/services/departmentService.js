
import { apiRequest } from "./api";

export function getAllDepartments() {
  return apiRequest("/departments");
}

export function getDepartmentById(id) {
  return apiRequest(`/departments/${id}`);
}

export function addDepartment(department) {
  return apiRequest("/departments", {
    method: "POST",
    body: JSON.stringify(department)
  });
}

export const createDepartment = addDepartment;

export function updateDepartment(id, department) {
  return apiRequest(`/departments/${id}`, {
    method: "PUT",
    body: JSON.stringify(department)
  });
}

export function deleteDepartment(id) {
  return apiRequest(`/departments/${id}`, {
    method: "DELETE"
  });
}
