
package com.sms.studentmanagement.service;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.entity.Department;
import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.repository.DepartmentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final AdminRepository adminRepository;

    public DepartmentService(
            DepartmentRepository departmentRepository,
            AdminRepository adminRepository) {

        this.departmentRepository = departmentRepository;
        this.adminRepository = adminRepository;
    }

    // Get logged-in admin
    private Admin getAdmin(String email) {
        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Admin account not found"));
    }

    // Get all departments belonging to logged-in admin
    public List<Department> getAllDepartments(String email) {

        Admin admin = getAdmin(email);

        return departmentRepository.findAllByOwner_Id(admin.getId());
    }

    // Get department by ID and admin
    public Department getDepartmentById(Long id, String email) {

        Admin admin = getAdmin(email);

        return departmentRepository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));
    }

    // Add department to logged-in admin
    @Transactional
    public Department addDepartment(
            Department department,
            String email) {

        Admin admin = getAdmin(email);

        if (departmentRepository.existsByOwner_IdAndDepartmentCode(
                admin.getId(),
                department.getDepartmentCode())) {

            throw new RuntimeException(
                    "Department code already exists");
        }

        if (departmentRepository.existsByOwner_IdAndDepartmentNameIgnoreCase(
                admin.getId(),
                department.getDepartmentName())) {

            throw new RuntimeException(
                    "Department name already exists");
        }

        department.setId(null);

        // Assign owner automatically
        department.setOwner(admin);

        return departmentRepository.save(department);
    }

    // Update department belonging to logged-in admin
    @Transactional
    public Department updateDepartment(
            Long id,
            Department updatedDepartment,
            String email) {

        Admin admin = getAdmin(email);

        Department existing = departmentRepository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Department not found"));

        var duplicateCode = departmentRepository
                .findByOwner_IdAndDepartmentCode(
                        admin.getId(),
                        updatedDepartment.getDepartmentCode()
                );

        if (duplicateCode.isPresent()
                && !Objects.equals(duplicateCode.get().getId(), id)) {

            throw new RuntimeException(
                    "Department code already exists");
        }

        if (!existing.getDepartmentName().equalsIgnoreCase(
                updatedDepartment.getDepartmentName())
                && departmentRepository
                .existsByOwner_IdAndDepartmentNameIgnoreCase(
                        admin.getId(),
                        updatedDepartment.getDepartmentName())) {

            throw new RuntimeException(
                    "Department name already exists");
        }

        existing.setDepartmentCode(
                updatedDepartment.getDepartmentCode());

        existing.setDepartmentName(
                updatedDepartment.getDepartmentName());

        existing.setDescription(
                updatedDepartment.getDescription());

        existing.setStatus(
                updatedDepartment.getStatus());

        return departmentRepository.save(existing);
    }

    // Delete department belonging to logged-in admin
    @Transactional
    public void deleteDepartment(Long id, String email) {

        Department department = getDepartmentById(id, email);

        departmentRepository.delete(department);
    }
}
