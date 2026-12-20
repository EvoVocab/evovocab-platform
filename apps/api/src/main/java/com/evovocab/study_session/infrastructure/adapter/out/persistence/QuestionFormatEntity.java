package com.evovocab.study_session.infrastructure.adapter.out.persistence;

import com.evovocab.shared.entities.IntegerIdAutoIncrement;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.Map;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "question_formats")
@Getter
@Setter
@NoArgsConstructor
public class QuestionFormatEntity extends IntegerIdAutoIncrement {

    @Column(name = "format", nullable = false, length = 50)
    private String format;

    @Column(name = "question_category", nullable = false, length = 50)
    private String questionCategory;

    @Column(name = "weight", nullable = false, precision = 3, scale = 2)
    private BigDecimal weight;

    @Column(name = "is_writing", nullable = false)
    private boolean writing;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "level_probability", nullable = false, columnDefinition = "json")
    private Map<String, BigDecimal> levelProbability;
}
