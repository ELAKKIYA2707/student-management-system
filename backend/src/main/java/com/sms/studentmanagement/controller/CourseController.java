
package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.entity.Course;
import com.sms.studentmanagement.service.CourseService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "http://localhost:5173")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    // Get all courses belonging to logged-in admin
    @GetMapping
    public List<Course> getAllCourses(
            Authentication authentication) {

        return courseService.getAllCourses(
                authentication.getName());
    }

    // Get course by ID
    @GetMapping("/{id}")
    public Course getCourseById(
            @PathVariable Long id,
            Authentication authentication) {

        return courseService.getCourseById(
                id,
                authentication.getName());
    }

    // Add course
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Course addCourse(
            @RequestBody Course course,
            Authentication authentication) {

        return courseService.addCourse(
                course,
                authentication.getName());
    }

    // Update course
    @PutMapping("/{id}")
    public Course updateCourse(
            @PathVariable Long id,
            @RequestBody Course course,
            Authentication authentication) {

        return courseService.updateCourse(
                id,
                course,
                authentication.getName());
    }

    // Delete course
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCourse(
            @PathVariable Long id,
            Authentication authentication) {

        courseService.deleteCourse(
                id,
                authentication.getName());
    }
}
