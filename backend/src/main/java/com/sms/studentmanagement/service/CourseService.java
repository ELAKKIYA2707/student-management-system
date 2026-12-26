
package com.sms.studentmanagement.service;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.entity.Course;
import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.repository.CourseRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final AdminRepository adminRepository;

    public CourseService(
            CourseRepository courseRepository,
            AdminRepository adminRepository) {

        this.courseRepository = courseRepository;
        this.adminRepository = adminRepository;
    }

    private Admin getAdmin(String email) {
        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Admin account not found"));
    }

    // Get all courses belonging to logged-in admin
    public List<Course> getAllCourses(String email) {

        Admin admin = getAdmin(email);

        return courseRepository.findAllByOwner_Id(admin.getId());
    }

    // Get course by ID and admin
    public Course getCourseById(Long id, String email) {

        Admin admin = getAdmin(email);

        return courseRepository.findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Course not found"));
    }

    // Add course
    @Transactional
    public Course addCourse(Course course, String email) {

        Admin admin = getAdmin(email);

        if (courseRepository.existsByOwner_IdAndCourseCode(
                admin.getId(), course.getCourseCode())) {

            throw new RuntimeException("Course code already exists");
        }

        course.setId(null);
        course.setOwner(admin);

        return courseRepository.save(course);
    }

    // Update course
    @Transactional
    public Course updateCourse(
            Long id,
            Course updatedCourse,
            String email) {

        Admin admin = getAdmin(email);

        Course existing = courseRepository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Course not found"));

        var duplicateCode = courseRepository
                .findByOwner_IdAndCourseCode(
                        admin.getId(),
                        updatedCourse.getCourseCode()
                );

        if (duplicateCode.isPresent()
                && !Objects.equals(duplicateCode.get().getId(), id)) {

            throw new RuntimeException("Course code already exists");
        }

        existing.setCourseCode(updatedCourse.getCourseCode());
        existing.setCourseName(updatedCourse.getCourseName());
        existing.setDepartment(updatedCourse.getDepartment());
        existing.setDuration(updatedCourse.getDuration());
        existing.setDescription(updatedCourse.getDescription());
        existing.setStatus(updatedCourse.getStatus());

        return courseRepository.save(existing);
    }

    // Delete course
    @Transactional
    public void deleteCourse(Long id, String email) {

        Course course = getCourseById(id, email);

        courseRepository.delete(course);
    }
}
