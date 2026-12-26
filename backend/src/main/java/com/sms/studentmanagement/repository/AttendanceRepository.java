
package com.sms.studentmanagement.repository;

import com.sms.studentmanagement.entity.Attendance;

import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository
        extends JpaRepository<Attendance, Long> {

    // Get all attendance records belonging to one admin
    List<Attendance> findAllByOwner_Id(Long adminId);

    // Find attendance record by ID and admin
    Optional<Attendance> findByIdAndOwner_Id(
            Long id,
            Long adminId
    );

    // Get attendance by date within one admin
    List<Attendance> findByOwner_IdAndAttendanceDate(
            Long adminId,
            LocalDate attendanceDate
    );

    // Get student attendance within one admin
    List<Attendance> findByOwner_IdAndStudentId(
            Long adminId,
            Long studentId
    );

    // Get a student's attendance on a particular date
    List<Attendance> findByOwner_IdAndStudentIdAndAttendanceDate(
            Long adminId,
            Long studentId,
            LocalDate attendanceDate
    );

    // Check duplicate attendance within one admin
    boolean existsByOwner_IdAndStudentIdAndAttendanceDate(
            Long adminId,
            Long studentId,
            LocalDate attendanceDate
    );
}
