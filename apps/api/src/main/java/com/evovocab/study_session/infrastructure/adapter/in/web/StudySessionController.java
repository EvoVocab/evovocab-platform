package com.evovocab.study_session.infrastructure.adapter.in.web;

import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.dto.responses.ApiResponse;
import com.evovocab.study_session.application.port.in.CancelStudySessionUseCase;
import com.evovocab.study_session.application.port.in.GetStudySessionAttemptsUseCase;
import com.evovocab.study_session.application.port.in.GetStudySessionsUseCase;
import com.evovocab.study_session.application.port.in.InitQuestionAttemptsUseCase;
import com.evovocab.study_session.application.port.in.PauseStudySessionUseCase;
import com.evovocab.study_session.application.port.in.ResumeStudySessionUseCase;
import com.evovocab.study_session.application.port.in.SubmitAnswerUseCase;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests.CancelStudySessionRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests.InitStudySessionRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests.PauseStudySessionRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests.ResumeStudySessionRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.requests.SubmitAnswerRequest;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.SessionAnswerAttemptResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionPageResponse;
import com.evovocab.study_session.infrastructure.adapter.in.web.dto.responses.StudySessionResponse;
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
    private final CancelStudySessionUseCase cancelStudySessionUseCase;
    private final PauseStudySessionUseCase pauseStudySessionUseCase;
    private final ResumeStudySessionUseCase resumeStudySessionUseCase;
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
    public ApiResponse<SessionAnswerAttemptResponse> submitAnswer(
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

    @PostMapping("/v1/study-sessions/pause")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> pauseStudySession(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody PauseStudySessionRequest request
    ) {
        pauseStudySessionUseCase.pauseStudySession(currentUser.getUsername(), request.sessionId());
        return ApiResponse.success(null);
    }

    @PostMapping("/v1/study-sessions/cancel")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> cancelStudySession(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody CancelStudySessionRequest request
    ) {
        cancelStudySessionUseCase.cancelStudySession(currentUser.getUsername(), request.sessionId());
        return ApiResponse.success(null);
    }

    @PostMapping("/v1/study-sessions/resume")
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> resumeStudySession(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody ResumeStudySessionRequest request
    ) {
        resumeStudySessionUseCase.resumeStudySession(currentUser.getUsername(), request.sessionId());
        return ApiResponse.success(null);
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
