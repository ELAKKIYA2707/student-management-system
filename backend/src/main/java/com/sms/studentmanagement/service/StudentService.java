
package com.sms.studentmanagement.service;

import com.sms.studentmanagement.dto.StudentRequest;
import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.entity.Student;
import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Objects;

@Service
public class StudentService {

    private final StudentRepository repository;
    private final AdminRepository adminRepository;

    public StudentService(
            StudentRepository repository,
            AdminRepository adminRepository) {
        this.repository = repository;
        this.adminRepository = adminRepository;
    }

    // Get logged-in admin
    private Admin getAdmin(String email) {
        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Admin account not found"));
    }

    // Get all students belonging to logged-in admin
    public List<Student> getAllStudents(String email) {
        Admin admin = getAdmin(email);
        return repository.findAllByOwner_Id(admin.getId());
    }

    // Get student by ID belonging to logged-in admin
    public Student getStudentById(Long id, String email) {

        Admin admin = getAdmin(email);

        return repository.findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Student not found with ID: " + id));
    }

    // Search students belonging to logged-in admin
    public List<Student> searchStudents(String keyword, String email) {

        Admin admin = getAdmin(email);

        return repository.searchStudentsByAdmin(
                admin.getId(),
                keyword.trim()
        );
    }

    // Add student to logged-in admin account
    @Transactional
    public Student addStudent(StudentRequest request, String email) {

        Admin admin = getAdmin(email);

        if (repository.existsByOwner_IdAndStudentCode(
                admin.getId(), request.studentCode())) {
            throw new IllegalArgumentException(
                    "Student code already exists");
        }

        if (request.email() != null && !request.email().isBlank()
                && repository.existsByOwner_IdAndEmail(
                        admin.getId(), request.email())) {
            throw new IllegalArgumentException(
                    "Email already exists");
        }

        Student student = new Student();

        copyRequest(student, request);

        // Assign owner automatically
        student.setOwner(admin);

        return repository.save(student);
    }

    // Update only the logged-in admin's student
    @Transactional
    public Student updateStudent(
            Long id,
            StudentRequest request,
            String email) {

        Admin admin = getAdmin(email);

        Student student = repository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Student not found with ID: " + id));

        if (!Objects.equals(
                student.getStudentCode(),
                request.studentCode())
                && repository.existsByOwner_IdAndStudentCode(
                        admin.getId(), request.studentCode())) {

            throw new IllegalArgumentException(
                    "Student code already exists");
        }

        if (request.email() != null && !request.email().isBlank()
                && !Objects.equals(student.getEmail(), request.email())
                && repository.existsByOwner_IdAndEmail(
                        admin.getId(), request.email())) {

            throw new IllegalArgumentException(
                    "Email already exists");
        }

        copyRequest(student, request);

        return repository.save(student);
    }

    // Delete only the logged-in admin's student
    @Transactional
    public void deleteStudent(Long id, String email) {

        Admin admin = getAdmin(email);

        Student student = repository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException("Student not found with ID: " + id));

        repository.delete(student);
    }

    // Copy request data
    private void copyRequest(
            Student student,
            StudentRequest request) {

        student.setStudentCode(request.studentCode());
        student.setFirstName(request.firstName());
        student.setLastName(request.lastName());
        student.setEmail(request.email());
        student.setPhone(request.phone());
        student.setGender(request.gender());
        student.setDateOfBirth(request.dateOfBirth());
        student.setDepartment(request.department());
        student.setCourse(request.course());
        student.setAdmissionDate(request.admissionDate());
        student.setAddress(request.address());

        student.setStatus(
                request.status() == null || request.status().isBlank()
                        ? "ACTIVE"
                        : request.status()
        );
    }
}
