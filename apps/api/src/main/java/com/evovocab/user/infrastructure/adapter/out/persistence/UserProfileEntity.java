package com.evovocab.user.infrastructure.adapter.out.persistence;

import com.evovocab.shared.entities.AuditMetadata;
import com.evovocab.shared.entities.IdUUID;
import jakarta.persistence.AttributeOverride;
import jakarta.persistence.AttributeOverrides;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import java.util.List;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "learner_profiles")
@AttributeOverride(name = "id", column = @Column(name = "account_id", nullable = false, updatable = false))
@Getter
@Setter
@NoArgsConstructor
public class UserProfileEntity extends IdUUID {

    @MapsId
    @OneToOne
    private UserAccountEntity account;

    @Column(name = "full_name", nullable = false, length = 255)
    private String fullName;

    @Column(name = "english_variant", length = 50)
    private String englishVariant;

    @Column(name = "current_level", length = 50)
    private String currentLevel;

    @Column(name = "learning_goal", length = 255)
    private String learningGoal;

    @Column(name = "occupation", length = 100)
    private String occupation;

    @Column(name = "preferred_tone", length = 100)
    private String preferredTone;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "interests", columnDefinition = "json")
    private List<String> interests;

    @Column(name = "is_onboarding_completed", nullable = false)
    private boolean onboardingCompleted;

    @Embedded
    @AttributeOverrides({
        @AttributeOverride(
            name = "createdAt",
            column = @Column(name = "created_at", nullable = false, updatable = false)
        ),
        @AttributeOverride(name = "updatedAt", column = @Column(name = "updated_at", nullable = false))
    })
    private AuditMetadata auditMetadata;
}
