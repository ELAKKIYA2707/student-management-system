
package com.sms.studentmanagement.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(
    name = "courses",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_course_admin_code",
            columnNames = {"admin_id", "course_code"}
        ),
        @UniqueConstraint(
            name = "uk_course_admin_name",
            columnNames = {"admin_id", "course_name"}
        )
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "course_code", nullable = false, length = 30)
    private String courseCode;

    @Column(name = "course_name", nullable = false, length = 150)
    private String courseName;

    @Column(length = 100)
    private String department;

    @Column(name = "duration")
    private Integer duration;

    @Column(length = 500)
    private String description;

    @Column(nullable = false, length = 20)
    private String status = "Active";

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "admin_id", nullable = true)
    private Admin owner;
}
