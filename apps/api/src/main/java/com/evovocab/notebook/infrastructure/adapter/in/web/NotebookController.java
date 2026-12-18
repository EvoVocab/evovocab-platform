package com.evovocab.notebook.infrastructure.adapter.in.web;

import com.evovocab.notebook.application.service.CreateNotebookEntryService;
import com.evovocab.notebook.application.service.DeleteNotebookEntryService;
import com.evovocab.notebook.application.service.GetNotebookEntriesService;
import com.evovocab.notebook.application.service.NotebookVocabBankService;
import com.evovocab.notebook.application.service.UpdateNotebookEntryService;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.CreateNotebookEntryRequest;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookEntryPageResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookEntryResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.NotebookVocabBankPageResponse;
import com.evovocab.notebook.infrastructure.adapter.in.web.dto.UpdateNotebookEntryResponse;
import com.evovocab.security.adapters.CustomUserDetails;
import com.evovocab.shared.dto.responses.ApiResponse;
import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class NotebookController {

    private final NotebookVocabBankService notebookVocabBankService;
    private final CreateNotebookEntryService createNotebookEntryService;
    private final DeleteNotebookEntryService deleteNotebookEntryService;
    private final UpdateNotebookEntryService updateNotebookEntryService;
    private final GetNotebookEntriesService getNotebookEntriesService;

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

    @PostMapping("/v1/notebooks/entries")
    public ResponseEntity<ApiResponse<NotebookEntryResponse>> createEntry(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @Valid @RequestBody CreateNotebookEntryRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
            ApiResponse.created(createNotebookEntryService.create(currentUser.getUsername(), request.vocabularyId()))
        );
    }

    @GetMapping("/v1/notebooks/entries")
    public ApiResponse<NotebookEntryPageResponse> getEntries(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size
    ) {
        return ApiResponse.success(getNotebookEntriesService.getEntries(currentUser.getUsername(), page, size));
    }

    @DeleteMapping("/v1/notebooks/entries/{entryId}")
    public ApiResponse<Void> deleteEntry(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable UUID entryId
    ) {
        deleteNotebookEntryService.delete(currentUser.getUsername(), entryId);
        return ApiResponse.success(null, "Xóa mục từ thành công");
    }

    @PatchMapping("/v1/notebooks/entries/{entryId}")
    public ApiResponse<UpdateNotebookEntryResponse> updateEntryStatus(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @PathVariable UUID entryId
    ) {
        UpdateNotebookEntryResponse response = updateNotebookEntryService.updateStatus(
            currentUser.getUsername(),
            entryId
        );
        return ApiResponse.success(response, "Cập nhật trạng thái mục từ thành công");
    }
}
