package com.evovocab.notebook.infrastructure.adapter.in.web;

import com.evovocab.notebook.application.NotebookVocabBankService;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookVocabBankPageResponse;
import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.dto.responses.ApiResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class NotebookController {

    private final NotebookVocabBankService notebookVocabBankService;

    @GetMapping("/v1/notebooks/vocab-bank")
    public ApiResponse<NotebookVocabBankPageResponse> loadVocabBank(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(required = false) String keyword,
        @RequestParam(required = false) List<String> cefrLevels
    ) {
        return ApiResponse.success(
            notebookVocabBankService.loadVocabBank(
                currentUser == null ? null : currentUser.getUsername(),
                page,
                size,
                keyword,
                cefrLevels
            )
        );
    }
}
