
package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.entity.Attendance;
import com.sms.studentmanagement.service.AttendanceService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = "http://localhost:5173")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    // Get all attendance records
    @GetMapping
    public List<Attendance> getAllAttendance(
            Authentication authentication) {

        return attendanceService.getAllAttendance(
                authentication.getName());
    }

    // Get attendance by ID
    @GetMapping("/{id}")
    public Attendance getAttendanceById(
            @PathVariable Long id,
            Authentication authentication) {

        return attendanceService.getAttendanceById(
                id,
                authentication.getName());
    }

    // Get attendance by date
    @GetMapping("/date/{date}")
    public List<Attendance> getAttendanceByDate(
            @PathVariable LocalDate date,
            Authentication authentication) {

        return attendanceService.getAttendanceByDate(
                date,
                authentication.getName());
    }

    // Get attendance by student
    @GetMapping("/student/{studentId}")
    public List<Attendance> getAttendanceByStudent(
            @PathVariable Long studentId,
            Authentication authentication) {

        return attendanceService.getAttendanceByStudent(
                studentId,
                authentication.getName());
    }

    // Mark attendance
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Attendance markAttendance(
            @RequestBody Attendance attendance,
            Authentication authentication) {

        return attendanceService.markAttendance(
                attendance,
                authentication.getName());
    }

    // Update attendance
    @PutMapping("/{id}")
    public Attendance updateAttendance(
            @PathVariable Long id,
            @RequestBody Attendance attendance,
            Authentication authentication) {

        return attendanceService.updateAttendance(
                id,
                attendance,
                authentication.getName());
    }

    // Delete attendance
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAttendance(
            @PathVariable Long id,
            Authentication authentication) {

        attendanceService.deleteAttendance(
                id,
                authentication.getName());
    }
}
