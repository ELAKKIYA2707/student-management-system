
package com.sms.studentmanagement.repository;

import com.sms.studentmanagement.entity.Department;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DepartmentRepository
        extends JpaRepository<Department, Long> {

    // Get departments belonging to one admin
    List<Department> findAllByOwner_Id(Long adminId);

    // Find department by ID and admin
    Optional<Department> findByIdAndOwner_Id(
            Long id,
            Long adminId
    );

    // Find department by code within one admin
    Optional<Department> findByOwner_IdAndDepartmentCode(
            Long adminId,
            String departmentCode
    );

    // Check duplicate department code within one admin
    boolean existsByOwner_IdAndDepartmentCode(
            Long adminId,
            String departmentCode
    );

    // Check duplicate department name within one admin
    boolean existsByOwner_IdAndDepartmentNameIgnoreCase(
            Long adminId,
            String departmentName
    );
}
