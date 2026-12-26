
package com.sms.studentmanagement.repository;

import com.sms.studentmanagement.entity.StudentMark;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface StudentMarkRepository
        extends JpaRepository<StudentMark, Long> {

    // Get all marks belonging to one admin
    List<StudentMark> findAllByOwner_Id(Long adminId);

    // Find mark by ID and admin
    Optional<StudentMark> findByIdAndOwner_Id(
            Long id,
            Long adminId
    );

    // Get student marks within one admin
    List<StudentMark> findByOwner_IdAndStudentId(
            Long adminId,
            Long studentId
    );

    // Get exam marks within one admin
    List<StudentMark> findByOwner_IdAndExamId(
            Long adminId,
            Long examId
    );

    // Check duplicate student-exam combination within one admin
    boolean existsByOwner_IdAndStudentIdAndExamId(
            Long adminId,
            Long studentId,
            Long examId
    );
}
