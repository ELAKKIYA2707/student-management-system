
package com.sms.studentmanagement.repository;

import com.sms.studentmanagement.entity.Course;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseRepository
        extends JpaRepository<Course, Long> {

    // Get all courses belonging to one admin
    List<Course> findAllByOwner_Id(Long adminId);

    // Find course by ID and admin
    Optional<Course> findByIdAndOwner_Id(
            Long id,
            Long adminId
    );

    // Check duplicate course code within one admin
    boolean existsByOwner_IdAndCourseCode(
            Long adminId,
            String courseCode
    );

    // Find course by code within one admin
    Optional<Course> findByOwner_IdAndCourseCode(
            Long adminId,
            String courseCode
    );
}
