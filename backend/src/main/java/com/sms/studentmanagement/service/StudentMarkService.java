package com.sms.studentmanagement.service;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.entity.Exam;
import com.sms.studentmanagement.entity.Student;
import com.sms.studentmanagement.entity.StudentMark;

import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.repository.ExamRepository;
import com.sms.studentmanagement.repository.StudentMarkRepository;
import com.sms.studentmanagement.repository.StudentRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class StudentMarkService {

    private final StudentMarkRepository markRepository;
    private final ExamRepository examRepository;
    private final StudentRepository studentRepository;
    private final AdminRepository adminRepository;

    public StudentMarkService(
            StudentMarkRepository markRepository,
            ExamRepository examRepository,
            StudentRepository studentRepository,
            AdminRepository adminRepository) {

        this.markRepository = markRepository;
        this.examRepository = examRepository;
        this.studentRepository = studentRepository;
        this.adminRepository = adminRepository;
    }

    private Admin getAdmin(String email) {
        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Admin not found"));
    }

    private StudentMark getOwnedMark(Long id, Long adminId) {
        return markRepository.findByIdAndOwner_Id(id, adminId)
                .orElseThrow(() ->
                        new RuntimeException("Mark record not found"));
    }

    private Student validateStudent(Long studentId, Long adminId) {
        if (studentId == null) {
            throw new RuntimeException("Student ID is required");
        }

        return studentRepository.findByIdAndOwner_Id(studentId, adminId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Student not found in your account"));
    }

    private Exam validateExam(Long examId, Long adminId) {
        if (examId == null) {
            throw new RuntimeException("Exam ID is required");
        }

        return examRepository.findByIdAndOwner_Id(examId, adminId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Exam not found in your account"));
    }

    public List<StudentMark> getAllMarks(String email) {
        Admin admin = getAdmin(email);

        return markRepository.findAllByOwner_Id(admin.getId());
    }

    public StudentMark getMarkById(Long id, String email) {
        Admin admin = getAdmin(email);

        return getOwnedMark(id, admin.getId());
    }

    public List<StudentMark> getMarksByStudent(
            Long studentId, String email) {

        Admin admin = getAdmin(email);

        validateStudent(studentId, admin.getId());

        return markRepository.findByOwner_IdAndStudentId(
                admin.getId(), studentId);
    }

    public List<StudentMark> getMarksByExam(
            Long examId, String email) {

        Admin admin = getAdmin(email);

        validateExam(examId, admin.getId());

        return markRepository.findByOwner_IdAndExamId(
                admin.getId(), examId);
    }

    public StudentMark addMark(StudentMark mark, String email) {
        Admin admin = getAdmin(email);

        validateMark(mark, admin.getId());

        boolean duplicate =
                markRepository
                        .existsByOwner_IdAndStudentIdAndExamId(
                                admin.getId(),
                                mark.getStudentId(),
                                mark.getExamId());

        if (duplicate) {
            throw new RuntimeException(
                    "Marks already entered for this student and exam");
        }

        mark.setId(null);
        mark.setOwner(admin);

        return markRepository.save(mark);
    }

    public StudentMark updateMark(
            Long id, StudentMark updatedMark, String email) {

        Admin admin = getAdmin(email);

        StudentMark existing = getOwnedMark(id, admin.getId());

        validateMark(updatedMark, admin.getId());

        List<StudentMark> sameRecords =
                markRepository.findByOwner_IdAndStudentId(
                        admin.getId(), updatedMark.getStudentId());

        boolean duplicate = sameRecords.stream()
                .anyMatch(m ->
                        !m.getId().equals(id)
                                && m.getExamId().equals(
                                        updatedMark.getExamId()));

        if (duplicate) {
            throw new RuntimeException("Duplicate marks record");
        }

        existing.setStudentId(updatedMark.getStudentId());
        existing.setExamId(updatedMark.getExamId());
        existing.setMarksObtained(updatedMark.getMarksObtained());
        existing.setRemarks(updatedMark.getRemarks());

        return markRepository.save(existing);
    }

    public void deleteMark(Long id, String email) {
        Admin admin = getAdmin(email);

        StudentMark mark = getOwnedMark(id, admin.getId());

        markRepository.delete(mark);
    }

    private void validateMark(StudentMark mark, Long adminId) {

        if (mark.getStudentId() == null ||
                mark.getExamId() == null) {

            throw new RuntimeException(
                    "Student ID and Exam ID are required");
        }

        if (mark.getMarksObtained() == null ||
                mark.getMarksObtained() < 0) {

            throw new RuntimeException("Marks cannot be negative");
        }

        validateStudent(mark.getStudentId(), adminId);

        Exam exam = validateExam(mark.getExamId(), adminId);

        if (exam.getTotalMarks() == null) {
            throw new RuntimeException(
                    "Exam total marks are not configured");
        }

        if (mark.getMarksObtained() > exam.getTotalMarks()) {
            throw new RuntimeException(
                    "Marks cannot exceed the exam's total marks");
        }
    }
}