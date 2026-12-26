
package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.entity.Department;
import com.sms.studentmanagement.service.DepartmentService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/departments")
@CrossOrigin(origins = "http://localhost:5173")
public class DepartmentController {

    private final DepartmentService departmentService;

    public DepartmentController(
            DepartmentService departmentService) {

        this.departmentService = departmentService;
    }

    // Get all departments belonging to logged-in admin
    @GetMapping
    public List<Department> getAllDepartments(
            Authentication authentication) {

        return departmentService.getAllDepartments(
                authentication.getName());
    }

    // Get department by ID
    @GetMapping("/{id}")
    public Department getDepartmentById(
            @PathVariable Long id,
            Authentication authentication) {

        return departmentService.getDepartmentById(
                id,
                authentication.getName());
    }

    // Add department
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Department addDepartment(
            @RequestBody Department department,
            Authentication authentication) {

        return departmentService.addDepartment(
                department,
                authentication.getName());
    }

    // Update department
    @PutMapping("/{id}")
    public Department updateDepartment(
            @PathVariable Long id,
            @RequestBody Department department,
            Authentication authentication) {

        return departmentService.updateDepartment(
                id,
                department,
                authentication.getName());
    }

    // Delete department
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteDepartment(
            @PathVariable Long id,
            Authentication authentication) {

        departmentService.deleteDepartment(
                id,
                authentication.getName());
    }
}
