package com.evovocab.test.vocab;

import com.evovocab.shared.dto.responses.ApiResponseDto;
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

    @GetMapping("/v1/vocabularies/search")
    public ApiResponseDto<List<Vocabulary>> search(
        @RequestParam String keyword,
        @RequestParam(required = false) Integer limit
    ) {
        return ApiResponseDto.success(service.search(keyword, limit), "Tra cứu thành công");
    }

    @GetMapping("/v1/vocabularies/{id}")
    public ApiResponseDto<VocabularyDetail> findById(@PathVariable Integer id) {
        return ApiResponseDto.success(service.findDetailedVocabularyById(id), "Xem chi tiết từ vựng");
    }

    @GetMapping("/v1/vocabularies/word_families/{vocab_id}")
    public ApiResponseDto<WordFamily> findWordFamily(@PathVariable("vocab_id") Integer vocabularyId) {
        return ApiResponseDto.success(service.findWordFamilyByVocabularyId(vocabularyId), null);
    }
}
