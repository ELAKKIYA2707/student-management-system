
package com.sms.studentmanagement.repository;

import com.sms.studentmanagement.entity.Student;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRepository
        extends JpaRepository<Student, Long> {

    // Find all students belonging to one admin
    List<Student> findAllByOwner_Id(Long adminId);

    // Find one student belonging to one admin
    Optional<Student> findByIdAndOwner_Id(Long id, Long adminId);

    // Check student code within one admin account
    boolean existsByOwner_IdAndStudentCode(
            Long adminId,
            String studentCode
    );

    // Check email within one admin account
    boolean existsByOwner_IdAndEmail(
            Long adminId,
            String email
    );

    // Search students within one admin account
    @Query("""
        SELECT s FROM Student s
        WHERE s.owner.id = :adminId
        AND (
            LOWER(s.firstName) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(s.lastName) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(s.email) LIKE LOWER(CONCAT('%', :keyword, '%'))
            OR LOWER(s.studentCode) LIKE LOWER(CONCAT('%', :keyword, '%'))
        )
        """)
    List<Student> searchStudentsByAdmin(
            @Param("adminId") Long adminId,
            @Param("keyword") String keyword
    );

}
