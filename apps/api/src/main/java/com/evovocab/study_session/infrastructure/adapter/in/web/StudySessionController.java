package com.evovocab.study_session.infrastructure.adapter.in.web;

import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.dto.responses.ApiResponse;
import com.evovocab.study_session.application.port.in.GetStudySessionAttemptsUseCase;
import com.evovocab.study_session.application.port.in.GetStudySessionsUseCase;
import com.evovocab.study_session.application.port.in.InitQuestionAttemptsUseCase;
import com.evovocab.study_session.application.port.in.SubmitAnswerUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.InitStudySessionRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionPageResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.StudySessionResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests.SubmitAnswerRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.SubmitAnswerResponse;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class StudySessionController {

    private final GetStudySessionAttemptsUseCase getStudySessionAttemptsUseCase;
    private final GetStudySessionsUseCase getStudySessionsUseCase;
    private final InitQuestionAttemptsUseCase initQuestionAttemptsUseCase;
    private final SubmitAnswerUseCase submitAnswerUseCase;

    @PostMapping("/v1/sessions/init")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<StudySessionResponse> initStudySession(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody InitStudySessionRequest request
    ) {
        return ApiResponse.success(initQuestionAttemptsUseCase.init(currentUser.getUsername(), request.selectedIds()));
    }

    @PostMapping("/v1/study-sessions/attempts/answer")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<SubmitAnswerResponse> submitAnswer(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody SubmitAnswerRequest request
    ) {
        return ApiResponse.success(
            submitAnswerUseCase.submitAnswer(
                currentUser.getUsername(),
                request.sessionId(),
                request.attemptId(),
                request.userAnswer()
            )
        );
    }

    @GetMapping("/v1/study-sessions/{sessionId}")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<StudySessionResponse> getStudySessionAttempts(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable UUID sessionId
    ) {
        return ApiResponse.success(
            getStudySessionAttemptsUseCase.getStudySessionAttempts(currentUser.getUsername(), sessionId)
        );
    }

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
