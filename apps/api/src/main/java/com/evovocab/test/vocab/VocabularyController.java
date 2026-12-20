package com.evovocab.test.vocab;

import com.evovocab.shared.dto.responses.ApiResponse;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
public class VocabularyController {

    private final VocabularyService service;

    @GetMapping("/v1/vocabs/search")
    public ApiResponse<List<Vocabulary>> search(
        @RequestParam String keyword,
        @RequestParam(required = false) Integer limit
    ) {
        return ApiResponse.success(service.search(keyword, limit));
    }

    @GetMapping("/v1/vocabs/{id}")
    public ApiResponse<Vocabulary> findById(@PathVariable Integer id) {
        return ApiResponse.success(service.findDetailedVocabularyById(id));
    }

    @GetMapping("/v1/vocabs/members/{id}")
    public ApiResponse<List<Vocabulary>> findWordFamily(@PathVariable("id") Integer vocabularyId) {
        return ApiResponse.success(service.findAllFamilyMemebers(vocabularyId));
    }
}
