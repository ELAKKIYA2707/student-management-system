package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.entity.StudentMark;
import com.sms.studentmanagement.service.StudentMarkService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/marks")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentMarkController {

    private final StudentMarkService markService;

    public StudentMarkController(StudentMarkService markService) {
        this.markService = markService;
    }

    @GetMapping
    public List<StudentMark> getAllMarks(
            Authentication authentication) {

        return markService.getAllMarks(authentication.getName());
    }

    @GetMapping("/{id}")
    public StudentMark getMarkById(
            @PathVariable Long id,
            Authentication authentication) {

        return markService.getMarkById(
                id, authentication.getName());
    }

    @GetMapping("/student/{studentId}")
    public List<StudentMark> getMarksByStudent(
            @PathVariable Long studentId,
            Authentication authentication) {

        return markService.getMarksByStudent(
                studentId, authentication.getName());
    }

    @GetMapping("/exam/{examId}")
    public List<StudentMark> getMarksByExam(
            @PathVariable Long examId,
            Authentication authentication) {

        return markService.getMarksByExam(
                examId, authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public StudentMark addMark(
            @RequestBody StudentMark mark,
            Authentication authentication) {

        return markService.addMark(
                mark, authentication.getName());
    }

    @PutMapping("/{id}")
    public StudentMark updateMark(
            @PathVariable Long id,
            @RequestBody StudentMark mark,
            Authentication authentication) {

        return markService.updateMark(
                id, mark, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteMark(
            @PathVariable Long id,
            Authentication authentication) {

        markService.deleteMark(
                id, authentication.getName());
    }
}