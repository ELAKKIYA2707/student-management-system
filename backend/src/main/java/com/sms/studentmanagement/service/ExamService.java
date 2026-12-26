package com.sms.studentmanagement.service;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.entity.Exam;
import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.repository.ExamRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ExamService {

    private final ExamRepository examRepository;
    private final AdminRepository adminRepository;

    public ExamService(
            ExamRepository examRepository,
            AdminRepository adminRepository) {

        this.examRepository = examRepository;
        this.adminRepository = adminRepository;
    }

    private Admin getAdmin(String email) {
        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
    }

    private Exam getOwnedExam(Long id, Long adminId) {
        return examRepository.findByIdAndOwner_Id(id, adminId)
                .orElseThrow(() -> new RuntimeException("Exam not found"));
    }

    public List<Exam> getAllExams(String email) {
        Admin admin = getAdmin(email);

        return examRepository.findAllByOwner_Id(admin.getId());
    }

    public Exam getExamById(Long id, String email) {
        Admin admin = getAdmin(email);

        return getOwnedExam(id, admin.getId());
    }

    public Exam addExam(Exam exam, String email) {
        Admin admin = getAdmin(email);

        validateExam(exam);

        boolean duplicate = examRepository
                .findAllByOwner_Id(admin.getId())
                .stream()
                .anyMatch(existing ->
                        existing.getExamCode().equalsIgnoreCase(
                                exam.getExamCode()));

        if (duplicate) {
            throw new RuntimeException("Exam code already exists");
        }

        exam.setId(null);
        exam.setOwner(admin);

        return examRepository.save(exam);
    }

    public Exam updateExam(Long id, Exam updatedExam, String email) {
        Admin admin = getAdmin(email);

        Exam existing = getOwnedExam(id, admin.getId());

        validateExam(updatedExam);

        boolean duplicate = examRepository
                .findAllByOwner_Id(admin.getId())
                .stream()
                .anyMatch(exam ->
                        !exam.getId().equals(id)
                                && exam.getExamCode().equalsIgnoreCase(
                                        updatedExam.getExamCode()));

        if (duplicate) {
            throw new RuntimeException("Exam code already exists");
        }

        existing.setExamCode(updatedExam.getExamCode());
        existing.setExamName(updatedExam.getExamName());
        existing.setCourse(updatedExam.getCourse());
        existing.setExamDate(updatedExam.getExamDate());
        existing.setTotalMarks(updatedExam.getTotalMarks());
        existing.setPassingMarks(updatedExam.getPassingMarks());
        existing.setStatus(updatedExam.getStatus());

        return examRepository.save(existing);
    }

    public void deleteExam(Long id, String email) {
        Admin admin = getAdmin(email);

        Exam exam = getOwnedExam(id, admin.getId());

        examRepository.delete(exam);
    }

    private void validateExam(Exam exam) {

        if (exam.getExamCode() == null ||
                exam.getExamCode().isBlank()) {
            throw new RuntimeException("Exam code is required");
        }

        if (exam.getExamName() == null ||
                exam.getExamName().isBlank()) {
            throw new RuntimeException("Exam name is required");
        }

        if (exam.getExamDate() == null) {
            throw new RuntimeException("Exam date is required");
        }

        if (exam.getTotalMarks() == null ||
                exam.getTotalMarks() <= 0) {
            throw new RuntimeException(
                    "Total marks must be greater than zero");
        }

        if (exam.getPassingMarks() == null ||
                exam.getPassingMarks() < 0 ||
                exam.getPassingMarks() > exam.getTotalMarks()) {
            throw new RuntimeException("Invalid passing marks");
        }

        if (exam.getStatus() == null ||
                !List.of("Scheduled", "Completed", "Cancelled")
                        .contains(exam.getStatus())) {
            throw new RuntimeException("Invalid exam status");
        }
    }
}