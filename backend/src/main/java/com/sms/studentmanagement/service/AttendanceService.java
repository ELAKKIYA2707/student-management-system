
package com.sms.studentmanagement.service;

import com.sms.studentmanagement.entity.Admin;
import com.sms.studentmanagement.entity.Attendance;
import com.sms.studentmanagement.repository.AdminRepository;
import com.sms.studentmanagement.repository.AttendanceRepository;
import com.sms.studentmanagement.repository.StudentRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final AdminRepository adminRepository;
    private final StudentRepository studentRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            AdminRepository adminRepository,
            StudentRepository studentRepository) {

        this.attendanceRepository = attendanceRepository;
        this.adminRepository = adminRepository;
        this.studentRepository = studentRepository;
    }

    // Get logged-in admin
    private Admin getAdmin(String email) {
        return adminRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new RuntimeException("Admin account not found"));
    }

    // Verify that the student belongs to this admin
    private void validateStudent(Long studentId, Long adminId) {

        if (studentId == null) {
            throw new RuntimeException("Student ID is required");
        }

        studentRepository.findByIdAndOwner_Id(studentId, adminId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Student not found in your account"));
    }

    // Validate attendance details
    private void validateAttendance(Attendance attendance) {

        if (attendance.getAttendanceDate() == null) {
            throw new RuntimeException("Attendance date is required");
        }

        if (attendance.getStatus() == null ||
                !List.of("Present", "Absent", "Late")
                        .contains(attendance.getStatus())) {

            throw new RuntimeException(
                    "Status must be Present, Absent, or Late");
        }
    }

    // Get all attendance records belonging to admin
    public List<Attendance> getAllAttendance(String email) {

        Admin admin = getAdmin(email);

        return attendanceRepository.findAllByOwner_Id(admin.getId());
    }

    // Get attendance by ID
    public Attendance getAttendanceById(Long id, String email) {

        Admin admin = getAdmin(email);

        return attendanceRepository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Attendance record not found"));
    }

    // Get attendance by date
    public List<Attendance> getAttendanceByDate(
            LocalDate date,
            String email) {

        Admin admin = getAdmin(email);

        return attendanceRepository
                .findByOwner_IdAndAttendanceDate(
                        admin.getId(),
                        date);
    }

    // Get attendance by student
    public List<Attendance> getAttendanceByStudent(
            Long studentId,
            String email) {

        Admin admin = getAdmin(email);

        validateStudent(studentId, admin.getId());

        return attendanceRepository
                .findByOwner_IdAndStudentId(
                        admin.getId(),
                        studentId);
    }

    // Mark attendance
    @Transactional
    public Attendance markAttendance(
            Attendance attendance,
            String email) {

        Admin admin = getAdmin(email);

        validateStudent(attendance.getStudentId(), admin.getId());
        validateAttendance(attendance);

        if (attendanceRepository
                .existsByOwner_IdAndStudentIdAndAttendanceDate(
                        admin.getId(),
                        attendance.getStudentId(),
                        attendance.getAttendanceDate())) {

            throw new RuntimeException(
                    "Attendance already marked for this student on this date");
        }

        // Do not accept an ID or owner supplied by the client
        attendance.setId(null);
        attendance.setOwner(admin);

        return attendanceRepository.save(attendance);
    }

    // Update attendance
    @Transactional
    public Attendance updateAttendance(
            Long id,
            Attendance updated,
            String email) {

        Admin admin = getAdmin(email);

        Attendance existing = attendanceRepository
                .findByIdAndOwner_Id(id, admin.getId())
                .orElseThrow(() ->
                        new RuntimeException(
                                "Attendance record not found"));

        validateStudent(updated.getStudentId(), admin.getId());
        validateAttendance(updated);

        List<Attendance> sameDateRecords =
                attendanceRepository
                        .findByOwner_IdAndStudentIdAndAttendanceDate(
                                admin.getId(),
                                updated.getStudentId(),
                                updated.getAttendanceDate());

        boolean duplicate = sameDateRecords.stream()
                .anyMatch(record -> !record.getId().equals(id));

        if (duplicate) {
            throw new RuntimeException(
                    "Attendance already marked for this student on this date");
        }

        existing.setStudentId(updated.getStudentId());
        existing.setAttendanceDate(updated.getAttendanceDate());
        existing.setStatus(updated.getStatus());
        existing.setRemarks(updated.getRemarks());

        return attendanceRepository.save(existing);
    }

    // Delete attendance
    @Transactional
    public void deleteAttendance(Long id, String email) {

        Attendance attendance = getAttendanceById(id, email);

        attendanceRepository.delete(attendance);
    }
}
