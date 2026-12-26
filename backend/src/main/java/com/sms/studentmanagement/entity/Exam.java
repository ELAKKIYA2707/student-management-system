
package com.sms.studentmanagement.entity;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(
    name = "exams",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_exam_admin_code",
            columnNames = {"admin_id", "exam_code"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Exam {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "exam_code", nullable = false, length = 30)
    private String examCode;

    @Column(nullable = false, length = 100)
    private String examName;

    @Column(length = 100)
    private String course;

    @Column(nullable = false)
    private LocalDate examDate;

    @Column(nullable = false)
    private Double totalMarks;

    @Column(nullable = false)
    private Double passingMarks;

    @Column(nullable = false)
    private String status = "Scheduled";

    // Admin account that owns this exam
    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_id", nullable = true)
    private Admin owner;
}
