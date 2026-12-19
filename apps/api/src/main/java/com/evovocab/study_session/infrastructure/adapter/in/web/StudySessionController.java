package com.evovocab.study_session.infrastructure.adapter.in.web;

import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.dto.responses.ApiResponse;
import com.evovocab.study_session.application.port.in.GetStudySessionsUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionPageResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.time.LocalDate;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class StudySessionController {

    private final GetStudySessionsUseCase getStudySessionsUseCase;

    @GetMapping("/v1/study-sessions")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<StudySessionPageResponse> getStudySessions(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(required = false) List<String> status,
        @RequestParam(required = false) LocalDate fromDate,
        @RequestParam(required = false) LocalDate toDate
    ) {
        return ApiResponse.success(
            getStudySessionsUseCase.getStudySessions(currentUser.getUsername(), page, size, status, fromDate, toDate)
        );
    }
}
