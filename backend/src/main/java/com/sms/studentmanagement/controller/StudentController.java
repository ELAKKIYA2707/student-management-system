
package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.dto.StudentRequest;
import com.sms.studentmanagement.entity.Student;
import com.sms.studentmanagement.service.StudentService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

    private final StudentService service;

    public StudentController(StudentService service) {
        this.service = service;
    }

    // Get all students belonging to logged-in admin
    @GetMapping
    public List<Student> getAllStudents(Authentication authentication) {
        return service.getAllStudents(authentication.getName());
    }

    // Get student by ID
    @GetMapping("/{id}")
    public Student getStudentById(
            @PathVariable Long id,
            Authentication authentication) {

        return service.getStudentById(
                id,
                authentication.getName()
        );
    }

    // Search students
    @GetMapping("/search")
    public List<Student> searchStudents(
            @RequestParam String keyword,
            Authentication authentication) {

        return service.searchStudents(
                keyword,
                authentication.getName()
        );
    }

    // Add student
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student addStudent(
            @Valid @RequestBody StudentRequest request,
            Authentication authentication) {

        return service.addStudent(
                request,
                authentication.getName()
        );
    }

    // Update student
    @PutMapping("/{id}")
    public Student updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentRequest request,
            Authentication authentication) {

        return service.updateStudent(
                id,
                request,
                authentication.getName()
        );
    }

    // Delete student
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStudent(
            @PathVariable Long id,
            Authentication authentication) {

        service.deleteStudent(
                id,
                authentication.getName()
        );
    }
}
