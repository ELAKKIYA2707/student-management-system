package com.sms.studentmanagement.controller;

import com.sms.studentmanagement.entity.Exam;
import com.sms.studentmanagement.service.ExamService;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/exams")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    @GetMapping
    public List<Exam> getAllExams(Authentication authentication) {
        return examService.getAllExams(authentication.getName());
    }

    @GetMapping("/{id}")
    public Exam getExamById(
            @PathVariable Long id,
            Authentication authentication) {

        return examService.getExamById(
                id, authentication.getName());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Exam addExam(
            @RequestBody Exam exam,
            Authentication authentication) {

        return examService.addExam(
                exam, authentication.getName());
    }

    @PutMapping("/{id}")
    public Exam updateExam(
            @PathVariable Long id,
            @RequestBody Exam exam,
            Authentication authentication) {

        return examService.updateExam(
                id, exam, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteExam(
            @PathVariable Long id,
            Authentication authentication) {

        examService.deleteExam(
                id, authentication.getName());
    }
}