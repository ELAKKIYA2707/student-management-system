
package com.sms.studentmanagement.repository;

import com.sms.studentmanagement.entity.Exam;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExamRepository
        extends JpaRepository<Exam, Long> {

    // Get all exams belonging to one admin
    List<Exam> findAllByOwner_Id(Long adminId);

    // Find exam by ID and admin
    Optional<Exam> findByIdAndOwner_Id(
            Long id,
            Long adminId
    );

    // Check duplicate exam code within one admin
    boolean existsByOwner_IdAndExamCode(
            Long adminId,
            String examCode
    );

    // Find exam by code within one admin
    Optional<Exam> findByOwner_IdAndExamCode(
            Long adminId,
            String examCode
    );
}
